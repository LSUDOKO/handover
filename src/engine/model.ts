import { type Classifier, classifier } from "./classify";
import weights from "./model.json";

/** The trained classifier. model/train.ts writes its weights. */
export const model: Classifier = classifier(weights);
