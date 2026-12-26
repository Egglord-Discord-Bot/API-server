import type * as TensorflowNode from '@tensorflow/tfjs-node';
import type Client from '@/helpers/Client';

type NodeUtilWithLegacyHelper = typeof import('node:util') & {
	isNullOrUndefined?: (value: unknown) => boolean
};

type TensorflowBackendStatus = ReturnType<typeof TensorflowNode.backend> & {
	isGPUPackage?: boolean
	isUsingGpuDevice?: boolean
};

let tensorflowNode: typeof TensorflowNode | undefined;

export default function loadTensorflowNode(client: Client) {
	if (tensorflowNode) return tensorflowNode;

	const nodeUtil = require('node:util') as NodeUtilWithLegacyHelper;
	nodeUtil.isNullOrUndefined ??= value => value === null || value === undefined;

	try {
		tensorflowNode = require('@tensorflow/tfjs-node-gpu') as typeof TensorflowNode;
		const backend = tensorflowNode.backend() as TensorflowBackendStatus;

		if (backend?.isGPUPackage && backend?.isUsingGpuDevice) {
			client.logger.ready('TensorFlow GPU backend is active.');
		} else {
			throw new Error('TensorFlow GPU device is not active.');
		}
	} catch (err) {
		client.logger.warn(`TensorFlow GPU backend unavailable; falling back to CPU. ${err instanceof Error ? err.message : String(err)}`);
		tensorflowNode = require('@tensorflow/tfjs-node') as typeof TensorflowNode;
	}

	return tensorflowNode;
}
