import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '../../../../../utils/testUtils';

import { sampleWorkoutLogs } from '@cwt/mocks';
import { WorkoutLogResponse } from '@cwt/schema/workouts';

import UpdateLogConfirmationOverlay from '../UpdateLogConfirmationOverlay';
import * as workoutsService from '../../../../../services/workoutsService';

// ---- Mocks for React Navigation and Context Hooks --//
// const mockNavigate = jest.fn();
const mockReplace = jest.fn();
const mockUseWorkoutContextMobile = jest.fn();
const mockUseWorkoutLogDetailContextMobile = jest.fn();
const mockUseAuthStore = jest.fn();
const mockUseWorkoutLibraryStore = jest.fn();
const mockUseWorkoutDraftStore = jest.fn();

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({
    replace: mockReplace,
  }),
}));

jest.mock('@cwt/hooks', () => ({
  useWorkoutContextMobile: () => mockUseWorkoutContextMobile(),
  useWorkoutLogDetailContextMobile: () =>
    mockUseWorkoutLogDetailContextMobile(),
}));

// ---- Mocks for State Management Hooks --//
jest.mock('@cwt/state/stores', () => ({
  useAuthStore: (selector: unknown) => mockUseAuthStore(selector),
  useWorkoutLibraryStore: (selector: unknown) =>
    mockUseWorkoutLibraryStore(selector),
  useWorkoutDraftStore: (selector: unknown) =>
    mockUseWorkoutDraftStore(selector),
}));

describe('UpdateLogConfirmationOverlay', () => {
  let isUpdateOverlayOpened = true;
  let setIsUpdateLogOverlayVisibleSpy = jest.fn();
  let setWorkoutSpy = jest.fn();
  let workoutToSave: WorkoutLogResponse = sampleWorkoutLogs[0];
  let updateWorkoutSpy = jest.fn();
  let session: { access_token: string } | null;
  // let updateWorkoutLogSpy: jest.SpyInstance;
  // let resetWorkoutSpy = jest.fn();
  let setModeSpy = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    isUpdateOverlayOpened = true;
    session = { access_token: 'test-token' };
    updateWorkoutSpy = jest.fn();

    mockUseWorkoutContextMobile.mockReturnValue({
      mobileOverlayHandlers: {
        isUpdateLogOverlayVisible: isUpdateOverlayOpened,
        setIsUpdateLogOverlayVisible: setIsUpdateLogOverlayVisibleSpy,
      },
    });

    mockUseWorkoutLogDetailContextMobile.mockReturnValue({
      workout: sampleWorkoutLogs[0],
      setWorkout: setWorkoutSpy,
    });

    mockUseAuthStore.mockImplementation((selector: any) => {
      const mockState = { session };
      return typeof selector === 'function' ? selector(mockState) : mockState;
    });

    mockUseWorkoutLibraryStore.mockImplementation((selector: any) => {
      const mockState = { updateWorkout: updateWorkoutSpy };
      return typeof selector === 'function' ? selector(mockState) : mockState;
    });

    // may not need to reset workout
    mockUseWorkoutDraftStore.mockImplementation((selector: any) => {
      const mockState = {
        setMode: setModeSpy,
        workoutToSave: workoutToSave,
      };
      return typeof selector === 'function' ? selector(mockState) : mockState;
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders when isUpdateLogOverlayVisible is true', () => {
    render(<UpdateLogConfirmationOverlay />);

    const title = screen.getByText(/Save Changes\?/i);
    const message = screen.getByText(
      /Do you want to save the updates to this workout log?/i,
    );

    expect(title).toBeOnTheScreen();
    expect(message).toBeOnTheScreen();
  });

  it('updates the workout, sets detail workout state, and navigates workout detail screen on success', async () => {
    const updateWorkoutLogSpy = jest
      .spyOn(workoutsService, 'updateWorkoutLog')
      .mockResolvedValueOnce(workoutToSave);

    render(<UpdateLogConfirmationOverlay />);

    fireEvent.press(screen.getByText(/^Save$/i, { exact: true }));

    await waitFor(() => {
      expect(updateWorkoutLogSpy).toHaveBeenCalledWith(
        'test-token',
        JSON.stringify(sampleWorkoutLogs[0]),
      );
      expect(updateWorkoutSpy).toHaveBeenCalledWith(sampleWorkoutLogs[0]);
      expect(setWorkoutSpy).toHaveBeenCalledWith(workoutToSave);
      expect(setModeSpy).toHaveBeenCalledWith('read');
      expect(mockReplace).toHaveBeenCalledWith('WorkoutDetail');
    });
  });

  it.skip('logs an error and does not update state when the API call fails', async () => {
    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const updateWorkoutLogSpy = jest
      .spyOn(workoutsService, 'deleteWorkoutLog') // fix
      .mockRejectedValueOnce(new Error('Update log failed'));

    render(<UpdateLogConfirmationOverlay />);

    fireEvent.press(screen.getByText('Save', { exact: true }));

    await waitFor(() => {
      expect(updateWorkoutLogSpy).toHaveBeenCalledWith(
        'test-token',
        JSON.stringify({ id: sampleWorkoutLogs[0].id }), // fix
      );
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error updating log:',
        expect.any(Error),
      );
    });

    expect(updateWorkoutSpy).not.toHaveBeenCalled();
    expect(setWorkoutSpy).not.toHaveBeenCalled();
    // test that workout log detail state was not set
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it.skip('logs an error and does not call the API when there is no session', async () => {
    session = null;
    const consoleErrorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const updateWorkoutLogSpy = jest.spyOn(workoutsService, 'deleteWorkoutLog'); // fix

    render(<UpdateLogConfirmationOverlay />);

    fireEvent.press(screen.getByText('Save', { exact: true }));

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith('Session not found');
    });

    expect(updateWorkoutLogSpy).not.toHaveBeenCalled();
    expect(updateWorkoutSpy).not.toHaveBeenCalled();
    expect(setWorkoutSpy).not.toHaveBeenCalled();
    // test that workout log detail state was not set
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
