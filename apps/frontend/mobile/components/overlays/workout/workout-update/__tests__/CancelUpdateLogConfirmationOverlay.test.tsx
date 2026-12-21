import type { WorkoutContextType } from '@cwt/context';
import type { WorkoutLibrarySlice, WorkoutDraftSlice } from '@cwt/state/stores';
import type { WorkoutLogResponse } from '@cwt/schema/workouts';
import { sampleWorkoutLogs } from '@cwt/mocks';

import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '../../../../../utils/testUtils';

import CancelUpdateLogConfirmationOverlay from '../CancelUpdateLogConfirmationOverlay';
import * as workoutsService from '../../../../../services/workoutsService';

const mockReplace = jest.fn();
const mockUseWorkoutContextMobile = jest.fn();
const mockUseWorkoutLogDetailContextMobile = jest.fn();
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

jest.mock('@cwt/state/stores', () => ({
  useAuthStore: jest.fn(),
  useWorkoutLibraryStore: (selector: unknown) =>
    mockUseWorkoutLibraryStore(selector),
  useWorkoutDraftStore: (selector: unknown) =>
    mockUseWorkoutDraftStore(selector),
}));

let isCancelUpdateLogOverlayVisible: boolean;
let setIsCancelUpdateLogOverlayVisibleSpy: NonNullable<
  WorkoutContextType['mobileOverlayHandlers']
>['setIsCancelUpdateLogOverlayVisible'];
let updateWorkoutSpy: WorkoutLibrarySlice['updateWorkout'];
let workoutLogDetail: WorkoutLogResponse;
let setModeSpy: WorkoutDraftSlice['setMode'];
let resetWorkoutUpdateSpy: WorkoutDraftSlice['resetWorkoutUpdate'];

describe('CancelUpdateLogConfirmationOverlay', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    isCancelUpdateLogOverlayVisible = true;
    setIsCancelUpdateLogOverlayVisibleSpy = jest.fn();
    updateWorkoutSpy = jest.fn();
    workoutLogDetail = sampleWorkoutLogs[0];
    setModeSpy = jest.fn();
    resetWorkoutUpdateSpy = jest.fn();

    mockUseWorkoutContextMobile.mockReturnValue({
      mobileOverlayHandlers: {
        isCancelUpdateLogOverlayVisible,
        setIsCancelUpdateLogOverlayVisible:
          setIsCancelUpdateLogOverlayVisibleSpy,
      },
    });

    mockUseWorkoutLogDetailContextMobile.mockReturnValue({
      workout: workoutLogDetail,
      setWorkout: jest.fn(),
    });

    mockUseWorkoutLibraryStore.mockImplementation((selector: any) => {
      const mockState = { updateWorkout: updateWorkoutSpy };
      return typeof selector === 'function' ? selector(mockState) : mockState;
    });

    mockUseWorkoutDraftStore.mockImplementation((selector: any) => {
      const mockState = {
        setMode: setModeSpy,
        resetWorkoutUpdate: resetWorkoutUpdateSpy,
      };
      return typeof selector === 'function' ? selector(mockState) : mockState;
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders when isCancelUpdateLogOverlayVisible is true', () => {
    render(<CancelUpdateLogConfirmationOverlay />);

    expect(screen.getByText(/Discard changes\?/i)).toBeOnTheScreen();
    expect(
      screen.getByText(
        /You have unsaved changes. If you go back now, your edits will be lost./i,
      ),
    ).toBeOnTheScreen();
  });

  it('resets the workout draft before returning to workout details on discard', async () => {
    const initialWorkoutDraftState = workoutLogDetail;

    render(<CancelUpdateLogConfirmationOverlay />);

    fireEvent.press(screen.getByText('Discard changes', { exact: true }));

    await waitFor(() => {
      expect(workoutLogDetail).toEqual(initialWorkoutDraftState);
      expect(resetWorkoutUpdateSpy).toHaveBeenCalled();
    });
  });

  it('returns to workout details in read mode on discard', async () => {
    render(<CancelUpdateLogConfirmationOverlay />);

    fireEvent.press(screen.getByText('Discard changes', { exact: true }));

    await waitFor(() => {
      expect(setModeSpy).toHaveBeenCalledWith('read');
      expect(mockReplace).toHaveBeenCalledWith('WorkoutDetails');
    });
  });

  it('dismisses the dialog without navigating when keeping the edits', async () => {
    render(<CancelUpdateLogConfirmationOverlay />);

    fireEvent.press(screen.getByText('Keep editing', { exact: true }));

    await waitFor(() => {
      expect(setIsCancelUpdateLogOverlayVisibleSpy).toHaveBeenCalledWith(false);
      expect(mockReplace).not.toHaveBeenCalled();
      expect(resetWorkoutUpdateSpy).not.toHaveBeenCalled();
      expect(setModeSpy).not.toHaveBeenCalled();
    });
  });

  it('does not update the workout when discarding changes', async () => {
    const updateWorkoutLogSpy = jest.spyOn(workoutsService, 'updateWorkoutLog');

    render(<CancelUpdateLogConfirmationOverlay />);

    fireEvent.press(screen.getByText('Discard changes', { exact: true }));

    await waitFor(() => {
      expect(resetWorkoutUpdateSpy).toHaveBeenCalled();
      expect(updateWorkoutLogSpy).not.toHaveBeenCalled();
      expect(updateWorkoutSpy).not.toHaveBeenCalled();
    });
  });
});
