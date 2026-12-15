import { useState } from 'react';
import { Menu, IconButton } from 'react-native-paper';

interface WorkoutLogDetailProps {
  /** Triggers the flow to edit or update the current workout log. */
  handleUpdatePress: () => void;
  /** Triggers the flow to delete the current workout log. */
  handleDeletePress: () => void;
}

/**
 * Renders a menu with options to update or delete a workout log.
 *
 * @param {WorkoutLogDetailProps} props - Component props.
 */
export default function WorkoutLogDetailMenu({
  handleUpdatePress,
  handleDeletePress,
}: WorkoutLogDetailProps) {
  const [visible, setVisible] = useState(false);

  const openMenu = () => setVisible(true);

  const closeMenu = () => setVisible(false);
  return (
    <Menu
      visible={visible}
      onDismiss={closeMenu}
      anchor={<IconButton icon="dots-vertical" size={24} onPress={openMenu} />}
      anchorPosition="bottom"
    >
      <Menu.Item
        leadingIcon="pencil"
        onPress={() => {
          closeMenu();
          handleUpdatePress();
        }}
        title="Update Log"
      />
      <Menu.Item
        leadingIcon="trash-can"
        onPress={() => {
          closeMenu();
          handleDeletePress();
        }}
        title="Delete Log"
      />
    </Menu>
  );
}
