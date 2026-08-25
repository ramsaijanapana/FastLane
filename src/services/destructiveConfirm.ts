/**
 * Local destructive-edit confirmation.
 * Specs and button builders are pure; Alert.alert is a thin default presenter.
 * Callers may inject a presenter so cancel/confirm can be tested without the native dialog.
 */

import { Alert } from 'react-native';

export type DestructiveConfirmSpec = {
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
};

export type DestructiveConfirmButton = {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void;
};

export type DestructiveAlertPresenter = (
  title: string,
  message?: string,
  buttons?: DestructiveConfirmButton[],
) => void;

export function mealDeleteConfirmSpec(): DestructiveConfirmSpec {
  return {
    title: 'Delete meal?',
    message:
      'This meal will be removed from this device. This cannot be undone.',
    cancelLabel: 'Cancel',
    confirmLabel: 'Delete',
  };
}

export function waterDeleteConfirmSpec(): DestructiveConfirmSpec {
  return {
    title: 'Delete water entry?',
    message:
      'This water entry will be removed from this device. This cannot be undone.',
    cancelLabel: 'Cancel',
    confirmLabel: 'Delete',
  };
}

export function fastDeleteConfirmSpec(): DestructiveConfirmSpec {
  return {
    title: 'Delete fast?',
    message:
      'This fast will be removed from this device. This cannot be undone.',
    cancelLabel: 'Cancel',
    confirmLabel: 'Delete',
  };
}

export function backupImportConfirmSpec(): DestructiveConfirmSpec {
  return {
    title: 'Import backup?',
    message:
      'Importing this backup will overwrite the current local state on this device. Tracking already stored here will be replaced.',
    cancelLabel: 'Cancel',
    confirmLabel: 'Import',
  };
}

export function createDestructiveConfirmButtons(
  spec: DestructiveConfirmSpec,
  action: () => void,
): DestructiveConfirmButton[] {
  let confirmed = false;

  return [
    {
      text: spec.cancelLabel,
      style: 'cancel',
      onPress: () => undefined,
    },
    {
      text: spec.confirmLabel,
      style: 'destructive',
      onPress: () => {
        if (confirmed) {
          return;
        }

        confirmed = true;
        action();
      },
    },
  ];
}

export function presentDestructiveAlert(
  title: string,
  message?: string,
  buttons?: DestructiveConfirmButton[],
): void {
  Alert.alert(title, message, buttons);
}

export function confirmDestructiveEdit(
  spec: DestructiveConfirmSpec,
  action: () => void,
  presentAlert: DestructiveAlertPresenter = presentDestructiveAlert,
): void {
  presentAlert(
    spec.title,
    spec.message,
    createDestructiveConfirmButtons(spec, action),
  );
}
