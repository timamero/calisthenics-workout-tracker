import { useCallback, useEffect, useContext } from 'react';
import { BackHandler } from 'react-native';
import { useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';

import type { Mode, WorkoutLogResponse } from '@cwt/schema/workouts';
import { useWorkoutDraftStore } from '@cwt/state/stores';
import {
  useWorkoutContextMobile,
  useWorkoutLogDetailContextMobile,
} from '@cwt/hooks';

import type { CustomTheme } from '../../../../../theme';
import WorkoutDraftContext from '../../../../../contexts/WorkoutDraftContext';
import CustomButton from '../../../../common/buttons/CustomButton';
import WorkoutUpdateUI from './WorkoutUpdateUI';

/**
 * Manages the workout update process, including handling user interactions for
 * saving or canceling updates to a workout log. It sets up navigation options
 * and manages the visibility of confirmation dialogs for canceling or saving
 * updates.
 */
export default function WorkoutUpdate() {
  // --- Theme and Navigation ---
  const theme = useTheme() as CustomTheme;
  const navigation = useNavigation<any>();

  // --- State Management ---
  const initializeUpdatedWorkoutSave = useWorkoutDraftStore(
    (state) => state.initializeUpdatedWorkoutToSave,
  );
  const workoutTitle = useWorkoutDraftStore((state) => state.workoutTitle);
  const setWorkoutTitle = useWorkoutDraftStore(
    (state) => state.setWorkoutTitle,
  );
  const mode = useWorkoutDraftStore((state) => state.mode) as Mode;

  // --- Context ---
  const workoutDataScrollViewRef =
    useContext(WorkoutDraftContext)?.workoutDataScrollViewRef!;

  const workoutLogDetail = useWorkoutLogDetailContextMobile()
    .workout as WorkoutLogResponse;

  const setIsCancelUpdateLogOverlayVisible =
    useWorkoutContextMobile().mobileOverlayHandlers
      .setIsCancelUpdateLogOverlayVisible;
  const setIsUpdateLogOverlayVisible =
    useWorkoutContextMobile().mobileOverlayHandlers
      .setIsUpdateLogOverlayVisible;

  // --- Handlers ---
  const handleSavePress = useCallback(() => {
    initializeUpdatedWorkoutSave(workoutLogDetail);
    setIsUpdateLogOverlayVisible(true);
  }, [
    initializeUpdatedWorkoutSave,
    setIsUpdateLogOverlayVisible,
    workoutLogDetail,
  ]);

  // --- Navigation Options ---
  const headerLeft = useCallback(() => {
    return (
      <CustomButton
        mode="text"
        onPress={() => setIsCancelUpdateLogOverlayVisible(true)}
        style={{
          marginRight: 24,
        }}
        textColor={theme.colors.onBackground}
      >
        Cancel
      </CustomButton>
    );
  }, [setIsCancelUpdateLogOverlayVisible, theme.colors.onBackground]);

  const headerRight = useCallback(() => {
    return (
      <CustomButton mode="contained" onPress={() => handleSavePress()}>
        Save
      </CustomButton>
    );
  }, [handleSavePress]);

  useEffect(() => {
    navigation.setOptions({
      headerLeft: headerLeft,
      headerRight: headerRight,
      headerTitle: () => null,
    });
  }, [navigation, headerLeft, headerRight]);

  // --- Back Button Handling ---
  useEffect(() => {
    const onBackPress = () => {
      setIsCancelUpdateLogOverlayVisible(true);
      return true;
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      onBackPress,
    );

    return () => backHandler.remove();
  }, [setIsCancelUpdateLogOverlayVisible]);

  return (
    <WorkoutUpdateUI
      scrollViewRef={workoutDataScrollViewRef}
      workoutTitle={workoutTitle!}
      setWorkoutTitle={setWorkoutTitle}
      mode={mode}
    />
  );
}
