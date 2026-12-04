import { readWorkbench } from '~/utils/agent-workbench/handlers';

export default eventHandler((event) => readWorkbench(event, 'statistics'));
