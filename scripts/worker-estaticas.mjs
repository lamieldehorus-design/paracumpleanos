import { parentPort, workerData } from 'node:worker_threads';

const { bundlePath, distDir, cssLinksHtml, workerId, totalWorkers } = workerData;
const mod = await import(bundlePath);
const res = mod.renderizarLoteEnWorker(distDir, cssLinksHtml, workerId, totalWorkers);
parentPort.postMessage(res);
