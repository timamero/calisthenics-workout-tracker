import { type RefObject } from 'react';
import {
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ImageBackground,
} from 'react-native';
import { useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Mode } from '@cwt/schema/workouts';

import type { CustomTheme } from '../../../../../theme';

import WorkoutData from '../../../../features/workout/WorkoutData';
import WorkoutOverlays from '../../../../overlays/workout/workout-log/WorkoutOverlays';
import TextInputWithEdit from '../../../../common/forms/TextInputWithEdit';
import CancelUpdateLogConfirmationOverlay from '../../../../overlays/workout/workout-update/CancelUpdateLogConfirmationOverlay';
import UpdateLogConfirmationOverlay from '../../../../overlays/workout/workout-update/UpdateLogConfirmationOverlay';

interface WorkoutUpdateUIProps {
  scrollViewRef: RefObject<ScrollView | null>;
  workoutTitle: string;
  setWorkoutTitle: (text: string) => void;
  mode: Mode;
}

const BOTTOM_APPBAR_HEIGHT = 80;

/**
 * WorkoutUpdateUI component is the UI representation of the workout update
 * screen. It includes a scrollable view for workout data, a title input field,
 * and overlays for confirming updates or cancellations.
 * It handles keyboard avoidance and safe area insets for a better user
 * experience on mobile devices.
 *
 * @param {WorkoutUpdateUIProps} props - The props for the WorkoutUpdateUI
 * component.
 * @returns {JSX.Element} The rendered WorkoutUpdateUI component.
 */
export default function WorkoutUpdateUI({
  scrollViewRef,
  workoutTitle,
  setWorkoutTitle,
  mode,
}: WorkoutUpdateUIProps) {
  const theme = useTheme() as CustomTheme;
  const { bottom } = useSafeAreaInsets();
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
      }}
    >
      <ImageBackground
        source={require('../../../../../assets/grid.png')}
        imageStyle={{ opacity: mode === 'build' || mode === 'edit' ? 1 : 0 }}
        style={{
          flex: 1,
        }}
        resizeMode="repeat"
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            style={{
              marginBottom: BOTTOM_APPBAR_HEIGHT + bottom,
              flexGrow: 1,
            }}
            ref={scrollViewRef}
          >
            <View style={{ marginTop: 8 }}>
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
