import { allowancedCut } from "../geometry/allowance.js";
import { Rational } from "../geometry/rational.js";
import { planStripSubcuts } from "./strips.js";
import { planYardage } from "./yardage.js";
import type { PurchaseIncrement, PurchaseUnit } from "./yardage.js";

export interface StripInstructionPlanInput {
  requirementIds: string[];
  fabricId: string;
  finishedWidthIn: string;
  finishedHeightIn: string;
  allowanceIn: string;
  usableWofIn: string;
  requiredPieces: number;
  contingencyPercent: number;
  purchaseIncrement: PurchaseIncrement;
}

export interface StripInstructionPlan {
  schema: "qmn.instruction-plan/v1";
  method: "strip-plus-rotary-subcut";
  requirementIds: string[];
  fabricId: string;
  finishedPiece: { widthIn: string; heightIn: string };
  cutPiece: { widthIn: string; heightIn: string; measurementKind: "rotary-cut-outline" };
  usableWofIn: string;
  stripWidthIn: string;
  stripCount: number;
  subcutLengthIn: string;
  actualSubcutsPerStrip: number[];
  requiredPieces: number;
  capacityPieces: number;
  unusedCapacityPieces: number;
  yardage: {
    beforeContingencyIn: string;
    contingencyPercent: number;
    afterContingencyIn: string;
    purchase: { value: string; unit: PurchaseUnit };
    purchaseLengthIn: string;
    purchaseLengthM: string;
  };
}

export function buildStripInstructionPlan(input: StripInstructionPlanInput): StripInstructionPlan {
  const allowance = Rational.parsePositive(input.allowanceIn);
  const cut = allowancedCut(
    {
      width: Rational.parsePositive(input.finishedWidthIn),
      height: Rational.parsePositive(input.finishedHeightIn),
    },
    allowance,
  );
  const strips = planStripSubcuts({
    stripWidthIn: cut.width.toString(),
    subcutLengthIn: cut.height.toString(),
    requiredPieces: input.requiredPieces,
    usableWofIn: input.usableWofIn,
  });
  const yardage = planYardage({
    requiredLengthIn: strips.stripWidthIn.mul(Rational.of(BigInt(strips.stripCount))),
    contingencyPercent: input.contingencyPercent,
    purchaseIncrement: input.purchaseIncrement,
  });
  return {
    schema: "qmn.instruction-plan/v1",
    method: "strip-plus-rotary-subcut",
    requirementIds: input.requirementIds,
    fabricId: input.fabricId,
    finishedPiece: {
      widthIn: Rational.parsePositive(input.finishedWidthIn).toString(),
      heightIn: Rational.parsePositive(input.finishedHeightIn).toString(),
    },
    cutPiece: {
      widthIn: cut.width.toString(),
      heightIn: cut.height.toString(),
      measurementKind: "rotary-cut-outline",
    },
    usableWofIn: Rational.parsePositive(input.usableWofIn).toString(),
    stripWidthIn: strips.stripWidthIn.toString(),
    stripCount: strips.stripCount,
    subcutLengthIn: strips.subcutLengthIn.toString(),
    actualSubcutsPerStrip: strips.actualSubcutsPerStrip,
    requiredPieces: strips.requiredPieces,
    capacityPieces: strips.capacityPieces,
    unusedCapacityPieces: strips.unusedCapacityPieces,
    yardage: {
      beforeContingencyIn: yardage.beforeContingencyIn.toString(),
      contingencyPercent: yardage.contingencyPercent,
      afterContingencyIn: yardage.afterContingencyIn.toString(),
      purchase: { value: yardage.purchase.value.toString(), unit: yardage.purchase.unit },
      purchaseLengthIn: yardage.purchaseLengthIn.toString(),
      purchaseLengthM: yardage.purchaseLengthM.toString(),
    },
  };
}
