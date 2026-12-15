import {
  useWorkoutContextMobile,
  useWorkoutLogDetailContextMobile,
} from '@cwt/hooks';
import {
  useAuthStore,
  useWorkoutLibraryStore,
  useWorkoutDraftStore,
} from '@cwt/state/stores';
import { useNavigation } from '@react-navigation/native';
import { WorkoutLogResponse } from '@cwt/schema/workouts';

import ConfirmationDialog from '../../../common/feedback/ConfirmationDialog';
import { updateWorkoutLog } from '../../../../services/workoutsService';

/**
 * UpdateLogConfirmationOverlay component is a confirmation dialog that appears
 * when the user attempts to save updates to a workout log. It handles the update
 * process and updates the state accordingly.
 */
export default function UpdateLogConfirmationOverlay() {
  // --- UI Hooks ---
  const navigation = useNavigation<any>();

  // --- State Management ---
  const supabaseSession = useAuthStore((state) => state.session);
  const updateWorkout = useWorkoutLibraryStore((state) => state.updateWorkout);
  const workoutToSave = useWorkoutDraftStore(
    (state) => state.workoutToSave,
  ) as WorkoutLogResponse;
  const setMode = useWorkoutDraftStore((state) => state.setMode);

  // --- Context ---
  const workoutOverlayHandlers =
    useWorkoutContextMobile().mobileOverlayHandlers;
  const setDetailWorkout = useWorkoutLogDetailContextMobile().setWorkout;

  // --- Error Handling ---
  if (!workoutToSave) {
    console.error('Error: Cannot find log');
    return null;
  }
  if (!workoutOverlayHandlers) {
    console.error(
      'Error: useWorkoutContextMobile().mobileOverlayHandlers is null',
    );
    return null;
  }
  if (!setDetailWorkout) {
    console.error(
      'Error: useWorkoutLogDetailContextMobile().setWorkout is null',
    );
    return null;
  }

  // --- Variables ---
  const isUpdateLogOverlayVisible =
    workoutOverlayHandlers.isUpdateLogOverlayVisible;
  const setIsUpdateLogOverlayVisible =
    workoutOverlayHandlers.setIsUpdateLogOverlayVisible;

  // --- Handlers ---
  const handleUpdateLogPress = async () => {
    if (!supabaseSession) {
      console.error('Session not found');
      return;
    }

    const body = JSON.stringify(workoutToSave);

    try {
      const result = await updateWorkoutLog(supabaseSession.access_token, body);
      if (result) {
        updateWorkout(workoutToSave);
        setDetailWorkout(workoutToSave);
        setMode('read');
        navigation.replace('WorkoutDetails');
      } else {
        console.error(
          'Workout update request failed to delete log with ID: ',
          workoutToSave.id,
        );
      }
    } catch (e) {
      console.error('Error updating log:', e);
    }
  };

  return (
    <ConfirmationDialog
      title="Save Changes?"
      message="Do you want to save the updates to this workout log?"
      confirmButtonLabel="Save"
      isVisible={isUpdateLogOverlayVisible || false}
      handleHideDialog={setIsUpdateLogOverlayVisible}
      onConfirmationPress={handleUpdateLogPress}
    />
  );
}
