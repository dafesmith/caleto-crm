import { ConnectedAccountProvider, EmailOperation } from 'twenty-shared/types';

import { EmailComposerService } from 'src/engine/core-modules/tool/tools/email-tool/email-composer.service';
import { EmailToolExceptionCode } from 'src/engine/core-modules/tool/tools/email-tool/exceptions/email-tool.exception';

jest.mock('twenty-shared/utils', () => ({
  ...jest.requireActual('twenty-shared/utils'),
  canConnectedAccountPerformEmailOperation: () => true,
}));

const CALLER_USER_WORKSPACE_ID = '20202020-0000-4000-8000-000000000001';
const COLLEAGUE_USER_WORKSPACE_ID = '20202020-0000-4000-8000-000000000002';
const CONNECTED_ACCOUNT_ID = '20202020-0000-4000-8000-0000000000aa';

const buildConnectedAccount = ({
  scope,
  userWorkspaceId,
}: {
  scope: 'USER' | 'WORKSPACE';
  userWorkspaceId: string;
}) => ({
  id: CONNECTED_ACCOUNT_ID,
  handle: 'sender@example.com',
  provider: ConnectedAccountProvider.GOOGLE,
  scope,
  userWorkspaceId,
  connectionParameters: null,
  messageChannels: [],
});

const buildService = (connectedAccount: object) =>
  new EmailComposerService(
    {
      executeInWorkspaceContext: (callback: () => unknown) => callback(),
    } as never,
    { findOne: jest.fn().mockResolvedValue(connectedAccount) } as never,
    {} as never,
    {} as never,
  );

const composeWithChosenAccount = (
  service: EmailComposerService,
  workflowRunId?: string,
) =>
  service.composeEmail({
    parameters: {
      recipients: { to: 'client@example.com' },
      subject: 'Hello',
      body: {},
      connectedAccountId: CONNECTED_ACCOUNT_ID,
    },
    context: {
      workspaceId: 'workspace-id',
      userWorkspaceId: CALLER_USER_WORKSPACE_ID,
      workflowRunId,
    },
    operation: EmailOperation.SEND,
  });

const ACCESS_DENIED_MESSAGE = `No connected account found for id '${CONNECTED_ACCOUNT_ID}'`;

const getFailureMessage = async (outcome: Promise<unknown>) =>
  outcome.then(
    () => undefined,
    (error: Error) => error.message,
  );

describe('EmailComposerService connected account access', () => {
  it('rejects a colleague private mailbox chosen by the caller', async () => {
    const service = buildService(
      buildConnectedAccount({
        scope: 'USER',
        userWorkspaceId: COLLEAGUE_USER_WORKSPACE_ID,
      }),
    );

    await expect(composeWithChosenAccount(service)).rejects.toMatchObject({
      code: EmailToolExceptionCode.CONNECTED_ACCOUNT_NOT_FOUND,
      message: ACCESS_DENIED_MESSAGE,
    });
  });

  it.each([
    ['their own mailbox', 'USER', CALLER_USER_WORKSPACE_ID],
    ['a workspace-shared mailbox', 'WORKSPACE', COLLEAGUE_USER_WORKSPACE_ID],
  ] as const)(
    'lets the caller use %s',
    async (_label, scope, userWorkspaceId) => {
      const service = buildService(
        buildConnectedAccount({ scope, userWorkspaceId }),
      );

      expect(
        await getFailureMessage(composeWithChosenAccount(service)),
      ).not.toBe(ACCESS_DENIED_MESSAGE);
    },
  );

  it('leaves workflow runs free to send as another member', async () => {
    const service = buildService(
      buildConnectedAccount({
        scope: 'USER',
        userWorkspaceId: COLLEAGUE_USER_WORKSPACE_ID,
      }),
    );

    expect(
      await getFailureMessage(
        composeWithChosenAccount(service, 'workflow-run-id'),
      ),
    ).not.toBe(ACCESS_DENIED_MESSAGE);
  });
});
