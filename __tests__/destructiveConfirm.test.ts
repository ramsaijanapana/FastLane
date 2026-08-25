import {
  backupImportConfirmSpec,
  confirmDestructiveEdit,
  createDestructiveConfirmButtons,
  fastDeleteConfirmSpec,
  mealDeleteConfirmSpec,
  waterDeleteConfirmSpec,
} from '../src/services/destructiveConfirm';

const FORBIDDEN_COPY = /support@|mailto:|approved|legal|https?:\/\//i;

const collectCopy = (spec: {
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
}) => `${spec.title} ${spec.message} ${spec.cancelLabel} ${spec.confirmLabel}`;

describe('destructive confirm copy', () => {
  it('locks meal delete title and message', () => {
    expect(mealDeleteConfirmSpec()).toEqual({
      title: 'Delete meal?',
      message:
        'This meal will be removed from this device. This cannot be undone.',
      cancelLabel: 'Cancel',
      confirmLabel: 'Delete',
    });
  });

  it('locks water delete title and message', () => {
    expect(waterDeleteConfirmSpec()).toEqual({
      title: 'Delete water entry?',
      message:
        'This water entry will be removed from this device. This cannot be undone.',
      cancelLabel: 'Cancel',
      confirmLabel: 'Delete',
    });
  });

  it('locks fast delete title and message', () => {
    expect(fastDeleteConfirmSpec()).toEqual({
      title: 'Delete fast?',
      message:
        'This fast will be removed from this device. This cannot be undone.',
      cancelLabel: 'Cancel',
      confirmLabel: 'Delete',
    });
  });

  it('locks backup import title and message and warns that local state will be overwritten', () => {
    const spec = backupImportConfirmSpec();

    expect(spec).toEqual({
      title: 'Import backup?',
      message:
        'Importing this backup will overwrite the current local state on this device. Tracking already stored here will be replaced.',
      cancelLabel: 'Cancel',
      confirmLabel: 'Import',
    });
    expect(spec.message).toMatch(/overwrite the current local state/i);
  });

  it('does not invent support, legal, approval, or URL copy', () => {
    expect(collectCopy(mealDeleteConfirmSpec())).not.toMatch(FORBIDDEN_COPY);
    expect(collectCopy(waterDeleteConfirmSpec())).not.toMatch(FORBIDDEN_COPY);
    expect(collectCopy(fastDeleteConfirmSpec())).not.toMatch(FORBIDDEN_COPY);
    expect(collectCopy(backupImportConfirmSpec())).not.toMatch(FORBIDDEN_COPY);
  });
});

describe('destructive confirm actions', () => {
  it('never calls the supplied action when cancel is pressed', () => {
    let calls = 0;
    const buttons = createDestructiveConfirmButtons(mealDeleteConfirmSpec(), () => {
      calls += 1;
    });
    const cancel = buttons.find((button) => button.style === 'cancel');

    cancel?.onPress?.();
    cancel?.onPress?.();

    expect(cancel?.text).toBe('Cancel');
    expect(calls).toBe(0);
  });

  it('calls the supplied action exactly once when confirm is pressed', () => {
    let calls = 0;
    const buttons = createDestructiveConfirmButtons(fastDeleteConfirmSpec(), () => {
      calls += 1;
    });
    const confirm = buttons.find((button) => button.style === 'destructive');

    confirm?.onPress?.();
    confirm?.onPress?.();

    expect(confirm?.text).toBe('Delete');
    expect(calls).toBe(1);
  });

  it('still runs confirm once after cancel on the same button set', () => {
    let calls = 0;
    const buttons = createDestructiveConfirmButtons(
      waterDeleteConfirmSpec(),
      () => {
        calls += 1;
      },
    );
    const cancel = buttons.find((button) => button.style === 'cancel');
    const confirm = buttons.find((button) => button.style === 'destructive');

    cancel?.onPress?.();
    confirm?.onPress?.();
    confirm?.onPress?.();

    expect(calls).toBe(1);
  });

  it('uses an injectable presenter so Alert.alert stays a thin wrapper', () => {
    let calls = 0;
    let presentedTitle = '';
    let presentedMessage = '';
    let presentedButtons: Array<{
      text: string;
      style?: string;
      onPress?: () => void;
    }> = [];

    confirmDestructiveEdit(
      backupImportConfirmSpec(),
      () => {
        calls += 1;
      },
      (title, message, buttons) => {
        presentedTitle = title;
        presentedMessage = message ?? '';
        presentedButtons = buttons ?? [];
      },
    );

    expect(presentedTitle).toBe('Import backup?');
    expect(presentedMessage).toMatch(/overwrite the current local state/i);
    expect(calls).toBe(0);

    presentedButtons.find((button) => button.style === 'cancel')?.onPress?.();
    expect(calls).toBe(0);

    const confirm = presentedButtons.find(
      (button) => button.style === 'destructive',
    );
    confirm?.onPress?.();
    confirm?.onPress?.();
    expect(confirm?.text).toBe('Import');
    expect(calls).toBe(1);
  });
});
