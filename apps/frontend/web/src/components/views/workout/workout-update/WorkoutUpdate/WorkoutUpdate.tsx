import { useWorkoutDraftStore } from '@cwt/state/stores';

import WorkoutData from '../../../../features/workout/WorkoutData';
import WorkoutUpdateUI from './WorkouUpdateUI';
import UpdateLogConfirmationOverlay from '../../../../overlays/workout/workout-update/UpdateLogConfirmationOverlay';
import CancelUpdateLogConfirmationOverlay from '../../../../overlays/workout/workout-update/CancelUpdateLogConfirmationOverlay';

/**
 * WorkoutUpdate component is the main component for updating a workout log. It manages
 * the state and context for the workout update process, including handling navigation,
 * saving updates, and managing overlays for confirmation dialogs.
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
