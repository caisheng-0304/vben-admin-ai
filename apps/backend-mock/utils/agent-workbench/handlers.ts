import type { EventHandlerRequest, H3Event } from 'h3';

import { verifyAccessToken } from '../jwt-utils';
import {
  forbiddenResponse,
  unAuthorizedResponse,
  useResponseError,
  useResponseSuccess,
} from '../response';
import { grantFor, stationNames, workbenchFixtures } from './fixtures';
import { readEvents, readStatistics } from './read-model';

const { disposals, tasks } = workbenchFixtures();

export function readWorkbench(
  event: H3Event<EventHandlerRequest>,
  resource: 'events' | 'statistics',
) {
  setResponseHeader(event, 'Cache-Control', 'no-store');
  const user = verifyAccessToken(event);
  if (!user) return unAuthorizedResponse(event);

  const grant = grantFor(user.username);
  if (!grant) return forbiddenResponse(event);

  try {
    const now = new Date();
    const data =
      resource === 'statistics'
        ? readStatistics(tasks, grant, now)
        : readEvents(disposals, grant, now, stationNames);
    return useResponseSuccess(data);
  } catch (error) {
    console.error('Failed to read workbench fixtures', error);
    setResponseStatus(event, 503);
    return useResponseError('工作台数据暂不可用');
  }
}
