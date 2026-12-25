import { usePage } from "../ui/page";
import { Faq } from "./faq";
import { Hero } from "./hero";
import { KeyMoves } from "./key-moves";
import { Limits } from "./limits";
import { Line } from "./line";
import { Numbers } from "./numbers";
import { Presses } from "./presses";
import { Ribbon } from "./ribbon";
import { Statement } from "./statement";
import { Teaser } from "./teaser";

export default function Landing() {
  usePage("Handover: slow down before you hand over the keys");
  return (
    <>
      <Hero />
      <Ribbon />
      <Statement />
      <Presses />
      <Line />
      <Teaser />
      <Numbers />
      <Limits />
      <KeyMoves />
      <Faq />
    </>
  );
}
