import { afterEach, expect, spyOn, test } from "bun:test";
import { allowedArchive, source } from "../src/sources/address";
import { mailArchivePage } from "../src/sources/archive";
import { github } from "../src/sources/github";
import { parseMbox, sender, subject } from "../src/sources/mbox";
import { parse } from "../src/sources/paste";

test("understands the ways people name a project", () => {
  for (const text of [
    "jqlang/jq",
    " github.com/jqlang/jq ",
    "https://github.com/jqlang/jq.git",
    "http://www.github.com/jqlang/jq/tree/master",
  ]) {
    expect(source(text)).toEqual({ kind: "github", repo: "jqlang/jq" });
  }
  expect(source("https://github.com/jqlang/jq/issues/2305#issuecomment-1")).toEqual({
    kind: "github",
    repo: "jqlang/jq",
    thread: 2305,
  });
  expect(source("jqlang/jq/issues/2305")).toMatchObject({ repo: "jqlang/jq", thread: 2305 });
  expect(source("https://www.mail-archive.com/xz-devel@tukaani.org/msg00566.html")).toEqual({
    kind: "mail-archive",
    list: "xz-devel@tukaani.org",
  });
  expect(source("https://lists.gnu.example.org/pipermail/bug-tar/2024-May/001.html")).toEqual({
    kind: "pipermail",
    base: "https://lists.gnu.example.org/pipermail/bug-tar/",
    list: "bug-tar",
  });
  expect(source("https://mail.python.org/archives/list/python-dev@python.org/latest")).toEqual({
    kind: "hyperkitty",
    base: "https://mail.python.org/archives/list/python-dev@python.org/",
    list: "python-dev@python.org",
  });
});

test("refuses everything else", () => {
  for (const text of [
    "",
    "hello",
    "a/b/c",
    "../..",
    "https://example.com/a",
    "javascript:alert(1)",
    "https://github.com/jq",
    "https://127.0.0.1/pipermail/a/",
    "https://localhost/pipermail/a/",
    "https://host.internal/pipermail/a/",
  ]) {
    expect(source(text)).toBeUndefined();
  }
});

test("the Worker fetches list archives only", () => {
  for (const url of [
    "https://www.mail-archive.com/xz-devel@tukaani.org/maillist.html",
    "https://www.mail-archive.com/xz-devel@tukaani.org/msg00566.html",
    "https://lists.debian.org/pipermail/a-list/",
    "https://lists.debian.org/pipermail/a-list/2024-May.txt.gz",
    "https://sourceware.org/pipermail/a-list/2024q2.txt.gz",
    "https://mail.python.org/archives/list/python-dev@python.org/export/python-dev@python.org.mbox.gz?start=2024-01-01&end=2024-04-01",
  ]) {
    expect(allowedArchive(url)?.href).toBe(url);
  }
  for (const url of [
    "http://lists.debian.org/pipermail/a-list/",
    "https://lists.debian.org/pipermail/a-list/../../secret",
    "https://lists.debian.org/pipermail/a-list/attachments/evil.html",
    "https://10.0.0.1/pipermail/a-list/",
    "https://metadata.internal/pipermail/a-list/",
    "https://user@lists.debian.org/pipermail/a-list/",
    "https://lists.debian.org:8080/pipermail/a-list/",
    "https://www.mail-archive.com/faq.html",
    "https://example.com/?x=https://www.mail-archive.com/a@b.c/msg00001.html",
  ]) {
    expect(allowedArchive(url)).toBeUndefined();
  }
});

const MBOX = `From ann at example.org  Wed May  1 10:00:00 2024
From: ann at example.org (Ann Lee)
Date: Wed, 1 May 2024 10:00:00 +0200
Subject: [tools] A patch
Message-ID: <1@x>

Here is a patch. Write to me at ann@example.org.

From bob at example.org  Thu May  2 10:00:00 2024
From: =?utf-8?q?Bob_Jos=C3=A9?= <bob@example.org>
Date: Thu, 2 May 2024 10:00:00 +0000 (UTC)
Subject: Re: [tools] A patch
In-Reply-To: <1@x>
Message-ID: <2@x>
Content-Type: multipart/alternative; boundary="b"

--b
Content-Type: text/plain; charset=utf-8
Content-Transfer-Encoding: quoted-printable

It has been a =
whole day. Caf=C3=A9 closed.
--b
Content-Type: text/html

<p>no</p>
--b--

From ann at example.org  Fri May  3 10:00:00 2024
From: ann at example.org (Ann Lee)
Date: Fri, 3 May 2024 10:00:00 +0200
Subject: Something else
Message-ID: <3@x>

Hello.
`;

test("reads a mailbox: names, dates, threads and encoded text", () => {
  const { messages } = parseMbox(MBOX, "tools");
  expect(messages.map((m) => [m.author, m.keeper, m.opener, m.title])).toEqual([
    ["Ann Lee", true, true, "A patch"],
    ["Bob José", false, false, "A patch"],
    ["Ann Lee", true, true, "Something else"],
  ]);
  expect(messages[0]?.at).toBe(Date.UTC(2024, 4, 1, 8));
  expect(messages[1]?.body).toBe("It has been a whole day. Café closed.");
  expect(messages[1]?.thread).toBe(messages[0]?.thread as string);
  expect(JSON.stringify(messages)).not.toContain("@example.org");
});

test("the reader may say who holds the keys", () => {
  const { messages } = parse(MBOX, ["bob josé"]);
  expect(messages.filter((m) => m.keeper).map((m) => m.author)).toEqual(["Bob José"]);
});

test("nobody is taken for the maintainer when several people wrote the most", () => {
  const mail = (name: string, day: number) =>
    `From x Mon Jan  ${day} 10:00:00 2024\nFrom: ${name} <${name}@example.org>\nDate: Mon, ${day} Jan 2024 10:00:00 +0000\nSubject: Release\n\nHello from ${name}.\n`;
  const keepers = (...mails: string[]) =>
    parseMbox(mails.join("\n"), "short")
      .messages.filter((m) => m.keeper)
      .map((m) => m.author);
  expect(keepers(mail("ann", 1), mail("bob", 2), mail("cat", 3))).toEqual([]);
  expect(keepers(mail("ann", 1), mail("bob", 2), mail("bob", 3))).toEqual(["bob", "bob"]);
});

test("sender and subject forms", () => {
  expect(sender('"Lee, Ann" <a@b.org>')).toBe("Lee, Ann");
  expect(sender("ann.lee@example.org")).toBe("ann.lee");
  expect(subject("Re: Fwd: [list] Re: Hello  there")).toBe("Hello there");
});

test("reads a pasted thread and explains what it cannot read", () => {
  const { messages } = parse(
    "Ann (2024-05-01): Is it dead?\nHello?\nBob, 2024-05-02 10:30: No.\nAnn (2024-05-03): Ok",
  );
  expect(messages.map((m) => m.body)).toEqual(["Is it dead?\nHello?", "No.", "Ok"]);
  expect(() => parse("just words")).toThrow("Start each message with a name and a date");
});

test("reads a message page of mail-archive.com without quotes or addresses", () => {
  const html = `<span itemprop="name">Re: [x] A patch</span><span class="date"><a href="/s">Tue, 07 Jun 2022 09:00:18 -0700</a></span>
<span itemprop="author" itemscope><span itemprop="name">Ann &amp; Co</span></span>
<div class="tSliceList"><ul><li class="icons-email"><a href="msg00555.html">A</a></li><ul><li class="icons-email tSliceCur">B</li></ul></ul></div>
<!--X-Body-of-Message--><blockquote>old <blockquote>older</blockquote></blockquote><pre>New &lt;b&gt; from me@x.org</pre><div class="msgButtons"></div>`;
  expect(mailArchivePage(html, "msg00566", "https://x")).toMatchObject({
    at: Date.UTC(2022, 5, 7, 16, 0, 18),
    author: "Ann & Co",
    thread: "msg00555",
    title: "A patch",
    body: "New <b> from [address]",
  });
});

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

/** Answers each call with the next step: a list, or a failure of the connection. */
function answers(...steps: (unknown[] | "drop")[]) {
  let calls = 0;
  globalThis.fetch = (async () => {
    const step = steps[calls++];
    if (step === "drop") throw new TypeError("network");
    return Response.json(step ?? []);
  }) as unknown as typeof fetch;
  return () => calls;
}

const ISSUE = {
  id: 1,
  number: 1,
  html_url: "https://github.com/a/b/issues/1",
  title: "Hello",
  body: "A question.",
  created_at: "2024-01-01T00:00:00Z",
  user: { login: "ann", type: "User" },
  author_association: "NONE",
};

test("a dropped connection to GitHub is tried once more", async () => {
  answers("drop", [], [ISSUE]);
  expect((await github("a/b", undefined, {})).messages).toHaveLength(1);
});

test("GitHub that stays away is explained, and stopping is not a failure", async () => {
  const calls = answers("drop", "drop", []);
  expect(github("a/b", undefined, {})).rejects.toThrow("GitHub did not answer in time");
  await Bun.sleep(5);
  expect(calls()).toBe(2);
  const again = answers("drop", []);
  expect(github("a/b", undefined, { signal: AbortSignal.abort() })).rejects.toThrow("network");
  await Bun.sleep(5);
  expect(again()).toBe(1);
});

test("every request to GitHub has a time limit", async () => {
  const limit = spyOn(AbortSignal, "timeout");
  answers([], [ISSUE]);
  await github("a/b", undefined, {});
  expect(limit).toHaveBeenCalledTimes(2);
  limit.mockRestore();
});
