import { useState } from 'react';
import { useNavigate, linkOptions } from '@tanstack/react-router';
import { Modal, Stack, Group, Button, Title } from '@mantine/core';

import { formatDuration } from '@cwt/utils';
import type { WorkoutLogResponse } from '@cwt/schema/workouts';
import { useWorkoutDraftStore } from '@cwt/state/stores';
import {
  useWorkoutLogDetailContextWeb,
  useWorkoutContextWeb,
} from '@cwt/hooks';

import WorkoutData from '../../../features/workout/WorkoutData';
import WorkoutMetadataItem from '../../../common/data-display/WorkoutMetadataItem';
import WorkoutLogDetailMenu from './WorkoutLogDetailMenu';
import DeleteLogConfirmationOverlay from './../DeleteLogConfirmationOverlay';
import DefaultLoader from '../../../common/feedback/DefaultLoader';

/**
 * WorkoutLogDetailOverlay component displays detailed information about a
 * specific workout log in a modal overlay. It provides options to update
 * or delete the workout log and shows relevant metadata such as date,
 * description, goal, and duration.
 *
 * The component uses various hooks to access the workout log context,
 * authentication state, and navigation. It also includes error handling to
 * ensure that all necessary data is available before rendering the overlay.
 */
export default function WorkoutLogDetailOverlay() {
  // --- Local State ---
  const [isLoaderVisible, setIsLoaderVisible] = useState<boolean>(false);

  // --- State Management ---
  const setDetailWorkout = useWorkoutLogDetailContextWeb().setWorkout;
  const resetWorkout = useWorkoutDraftStore((state) => state.resetWorkout);
  const setInitialWorkoutUpdateData = useWorkoutDraftStore(
    (state) => state.setInitialWorkoutUpdateData,
  );
  const setMode = useWorkoutDraftStore((state) => state.setMode);
  const setWorkoutTitle = useWorkoutDraftStore(
    (state) => state.setWorkoutTitle,
  );
  const workoutLogDetail = useWorkoutLogDetailContextWeb()
    .workout as WorkoutLogResponse;

  // --- Navigation Options ---
  const updateLinkOptions = linkOptions({
    to: '/update',
  });

  // --- Hooks ---
  const navigate = useNavigate();

  // --- Context ---
  const workoutOverlayHandlers = useWorkoutContextWeb().webOverlayHandlers;
  const workoutLogDetailOverlayHandlers =
    useWorkoutLogDetailContextWeb().webOverlayHandlers;

  // --- Error Handling ---
  if (!workoutLogDetail) {
    console.error('Error: Workout log detail not found.');
    return null;
  }
  if (!workoutOverlayHandlers) {
    console.error('Error: useWorkoutContextWeb().webOverlayHandlers is null.');
    return null;
  }
  if (!workoutLogDetailOverlayHandlers) {
    console.error(
      'Error: useWorkoutLogDetailContextWeb().webOverlayHandlers is null.',
    );
    return null;
  }

  // --- Variables ---
  const detailHandlers = workoutLogDetailOverlayHandlers.handlers;
  const detailOpened = workoutLogDetailOverlayHandlers.opened;
  const deleteLogOverlayHandler =
    workoutOverlayHandlers.deleteLogOverlayHandler;

  const duration = formatDuration(workoutLogDetail.duration!);
  const date = new Date(workoutLogDetail.date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // --- Handlers ---
  const handleCloseModal = () => {
    if (detailHandlers && setDetailWorkout) {
      detailHandlers.close();
      setDetailWorkout(null);
      resetWorkout();
    }
  };

  const handleUpdateClick = () => {
    setIsLoaderVisible(true);
    setInitialWorkoutUpdateData(workoutLogDetail.workout_data.data);
    setWorkoutTitle(workoutLogDetail.title || '');
    setMode('edit');
    navigate(updateLinkOptions);
  };

  return (
    <Modal
      opened={detailOpened || false}
      onClose={handleCloseModal}
      size="xl"
      withCloseButton={false}
    >
      {isLoaderVisible ? (
        <Stack justify="space-between" mih="80vh">
          <DefaultLoader />
        </Stack>
      ) : (
        <>
          <Stack align="stretch" w="100%">
            <Stack mb="lg">
              <Group justify="space-between">
                <Button
                  variant="outline"
                  color="dark"
                  onClick={handleCloseModal}
                >
                  Back to Workouts
                </Button>
                <WorkoutLogDetailMenu
                  handleUpdateClick={handleUpdateClick}
                  handleDeleteClick={() => deleteLogOverlayHandler.open()}
                />
              </Group>
              <Group justify="flex-start" mt="sm">
                <Title
                  order={2}
                  fz={{ base: 'h3', md: 'h2' }}
                  fw={800}
                  lh="xss"
                  lts="var(--mantine-letter-spacing-tight)"
                >
                  {workoutLogDetail.title}
                </Title>
              </Group>
              <Stack gap="md" justify="flex-start">
                <WorkoutMetadataItem label="Date" data={date} />
                {workoutLogDetail.description && (
                  <WorkoutMetadataItem
                    label="Description"
                    data={workoutLogDetail.description}
                  />
                )}
                {workoutLogDetail.goal && (
                  <WorkoutMetadataItem
                    label="Workout Goal"
                    data={workoutLogDetail.goal.toLocaleUpperCase()}
                  />
                )}
                {duration && (
                  <WorkoutMetadataItem
                    label="Duration (HH:MM:SS)"
                    data={duration}
                  />
                )}
              </Stack>

              <WorkoutData />
            </Stack>
          </Stack>
          <DeleteLogConfirmationOverlay />
        </>
      )}
    </Modal>
  );
}
