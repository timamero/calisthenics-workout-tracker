import { useWorkoutDraftStore } from '@cwt/state/stores';

import WorkoutData from '../../../../features/workout/WorkoutData';
import WorkoutUpdateUI from './WorkouUpdateUI';
import UpdateLogConfirmationOverlay from '../../../../overlays/workout/workout-update/UpdateLogConfirmationOverlay';
import CancelUpdateLogConfirmationOverlay from '../../../../overlays/workout/workout-update/CancelUpdateLogConfirmationOverlay';

/**
 * Manages the workout update process, including handling user interactions for
 * saving orcanceling updates to a workout log. It sets up navigation options and
 * manages the visibility of confirmation dialogs for canceling or saving updates.
 */
export default function WorkoutUpdate() {
  const mode = useWorkoutDraftStore((state) => state.mode);
  const workoutTitle = useWorkoutDraftStore((state) => state.workoutTitle);
  const setWorkoutTitle = useWorkoutDraftStore(
    (state) => state.setWorkoutTitle,
  );

  if (mode === null) {
    console.error('Error: Workout mode is null.');
    return null;
  }
  return (
    <WorkoutUpdateUI
      mode={mode}
      workoutTitle={workoutTitle || 'Untitled Workout'}
      setWorkoutTitle={setWorkoutTitle}
    >
      <WorkoutData />
      <UpdateLogConfirmationOverlay />
      <CancelUpdateLogConfirmationOverlay />
    </WorkoutUpdateUI>
  );
}
