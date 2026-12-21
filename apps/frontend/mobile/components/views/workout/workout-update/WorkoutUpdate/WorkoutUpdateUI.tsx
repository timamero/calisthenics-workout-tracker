import { type RefObject } from 'react';
import {
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ImageBackground,
  StyleSheet,
} from 'react-native';
import { useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Mode } from '@cwt/schema/workouts';

import type { CustomTheme } from '../../../../../theme';

import { BOTTOM_APPBAR_HEIGHT } from '../../../../constants/workout';
import WorkoutData from '../../../../features/workout/WorkoutData';
import WorkoutOverlays from '../../../../overlays/workout/workout-log/WorkoutOverlays';
import TextInputWithEdit from '../../../../common/forms/TextInputWithEdit';
import CancelUpdateLogConfirmationOverlay from '../../../../overlays/workout/workout-update/CancelUpdateLogConfirmationOverlay';
import UpdateLogConfirmationOverlay from '../../../../overlays/workout/workout-update/UpdateLogConfirmationOverlay';

interface WorkoutUpdateUIProps {
  /** Reference to the ScrollView containing workout data. */
  scrollViewRef: RefObject<ScrollView | null>;
  /** The title of the workout being updated. */
  workoutTitle: string;
  /** Function to update the workout title. */
  setWorkoutTitle: (text: string) => void;
  /** The current mode of the workout update process. */
  mode: Mode;
}

/**
 * Renders the UI for updating a workout log, including the workout title input,
 * workout data display, and overlays for confirming cancellation or saving updates.
 *
 * @param {WorkoutUpdateUIProps} props - Component props.
 */
export default function WorkoutUpdateUI({
  scrollViewRef,
  workoutTitle,
  setWorkoutTitle,
  mode,
}: WorkoutUpdateUIProps) {
  const theme = useTheme() as CustomTheme;
  const { bottom } = useSafeAreaInsets();
  const styles = createStyles(theme, bottom, BOTTOM_APPBAR_HEIGHT);

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../../../../../assets/grid.png')}
        imageStyle={{ opacity: mode === 'build' || mode === 'edit' ? 1 : 0 }}
        style={styles.imageBackground}
        resizeMode="repeat"
      >
        <KeyboardAvoidingView
          style={styles.keyboardAvoidingView}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            style={styles.scrollView}
            ref={scrollViewRef}
          >
            <View style={styles.titleContainer}>
              <TextInputWithEdit
                initialValue={workoutTitle}
                onSave={setWorkoutTitle}
                variant="title"
                hideEdit={mode === 'log' ? true : false}
                maxLength={70}
              />
            </View>
            <WorkoutData />
          </ScrollView>
        </KeyboardAvoidingView>
      </ImageBackground>

      <WorkoutOverlays />
      <CancelUpdateLogConfirmationOverlay />
      <UpdateLogConfirmationOverlay />
    </View>
  );
}

const createStyles = (
  theme: CustomTheme,
  bottomInset: number,
  bottomAppBarHeight: number,
) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    imageBackground: {
      flex: 1,
    },
    keyboardAvoidingView: {
      flex: 1,
    },
    scrollView: {
      flexGrow: 1,
      marginBottom: bottomAppBarHeight + bottomInset,
    },
    titleContainer: {
      marginTop: 8,
    },
  });
