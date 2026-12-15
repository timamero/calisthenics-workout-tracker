import {
  useWorkoutContextMobile,
  useWorkoutLogDetailContextMobile,
} from '@cwt/hooks';
import { useWorkoutDraftStore } from '@cwt/state/stores';
import { useNavigation } from '@react-navigation/native';

import ConfirmationDialog from '../../../common/feedback/ConfirmationDialog';

/**
 * CancelUpdateLogConfirmationOverlay component is a confirmation dialog that appears
 * when the user attempts to cancel updating a workout log. It handles the cancellation
 * process and updates the state accordingly.
 */
export default function CancelUpdateLogConfirmationOverlay() {
  // --- UI Hooks ---
  const navigation = useNavigation<any>();

  // --- State Management ---
  const resetWorkoutUpdate = useWorkoutDraftStore(
    (state) => state.resetWorkoutUpdate,
  );
  const setMode = useWorkoutDraftStore((state) => state.setMode);

  // --- Context ---
  const workoutOverlayHandlers =
    useWorkoutContextMobile().mobileOverlayHandlers;

  // --- Error Handling ---
  if (!workoutOverlayHandlers) {
    console.error(
      'Error: useWorkoutContextMobile().mobileOverlayHandlers is null',
    );
    return null;
  }

  // --- Variables ---
  const isCancelUpdateLogOverlayVisible =
    workoutOverlayHandlers.isCancelUpdateLogOverlayVisible;
  const setIsCancelUpdateLogOverlayVisible =
    workoutOverlayHandlers.setIsCancelUpdateLogOverlayVisible;

  // --- Handlers ---
  const handleConfirmationPress = async () => {
    resetWorkoutUpdate();
    setMode('read');
    navigation.replace('WorkoutDetails');
  };

  return (
    <ConfirmationDialog
      title="Discard changes?"
      message="You have unsaved changes. If you go back now, your edits will be lost."
      confirmButtonLabel="Discard changes"
      cancelButtonLabel="Keep editing"
      isVisible={isCancelUpdateLogOverlayVisible || false}
      handleHideDialog={setIsCancelUpdateLogOverlayVisible}
      onConfirmationPress={handleConfirmationPress}
    />
  );
}
