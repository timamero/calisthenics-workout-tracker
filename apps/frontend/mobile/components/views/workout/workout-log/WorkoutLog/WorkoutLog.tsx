import { useCallback, useEffect, useContext } from 'react';
import { BackHandler } from 'react-native';
import { useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';

import type { Mode } from '@cwt/schema/workouts';
import { useWorkoutDraftStore } from '@cwt/state/stores';
import { useWorkoutContextMobile } from '@cwt/hooks';

import type { CustomTheme } from '../../../../../theme';
import WorkoutDraftContext from '../../../../../contexts/WorkoutDraftContext';
import CustomButton from '../../../../common/buttons/CustomButton';
import WorkoutLogUI from './WorkoutLogUI';

/**
 * Manages the state and behavior of the Workout Log screen, including navigation,
 * workout title management, and handling of cancel/save actions.
 */
export default function WorkoutLog() {
  // --- Theme and Navigation ---
  const theme = useTheme() as CustomTheme;
  const navigation = useNavigation<any>();

  // --- State Management ---
  const mode = useWorkoutDraftStore((state) => state.mode) as Mode;
  const workoutTitle = useWorkoutDraftStore((state) => state.workoutTitle);
  const setWorkoutTitle = useWorkoutDraftStore(
    (state) => state.setWorkoutTitle,
  );

  // --- Context ---
  const workoutDataScrollViewRef =
    useContext(WorkoutDraftContext)?.workoutDataScrollViewRef!;

  const setIsCancelWorkoutDialogVisible =
    useWorkoutContextMobile().mobileOverlayHandlers
      .setIsCancelWorkoutDialogVisible!;
  const setIsSaveWorkoutDialogVisible =
    useWorkoutContextMobile().mobileOverlayHandlers
      .setIsSaveWorkoutDialogVisible!;

  // --- Navigation Options ---
  const headerLeft = useCallback(
    () => (
      <CustomButton
        mode="text"
        onPress={() => setIsCancelWorkoutDialogVisible(true)}
        style={{
          marginRight: 24,
        }}
        textColor={theme.colors.onBackground}
      >
        Cancel
      </CustomButton>
    ),
    [setIsCancelWorkoutDialogVisible, theme.colors.onBackground],
  );

  const headerRight = useCallback(
    () => (
      <CustomButton
        mode="contained"
        onPress={() => setIsSaveWorkoutDialogVisible(true)}
      >
        Finish
      </CustomButton>
    ),
    [setIsSaveWorkoutDialogVisible],
  );

  useEffect(() => {
    navigation.setOptions({
      headerLeft,
      headerRight,
      headerTitle: () => null,
    });
  }, [navigation, headerLeft, headerRight]);

  // --- Back Button Handling ---
  useEffect(() => {
    const onBackPress = () => {
      setIsCancelWorkoutDialogVisible(true);
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress,
    );

    return () => backHandler.remove();
  }, [setIsCancelWorkoutDialogVisible]);

  return (
    <WorkoutLogUI
      scrollViewRef={workoutDataScrollViewRef}
      workoutTitle={workoutTitle!}
      setWorkoutTitle={setWorkoutTitle}
      mode={mode}
    />
  );
}
