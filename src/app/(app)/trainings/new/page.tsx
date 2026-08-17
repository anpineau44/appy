import { TrainingForm } from "../training-form";
import { createTraining } from "../actions";

export default function NewTrainingPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">New training</h1>
      <TrainingForm action={createTraining} />
    </div>
  );
}
