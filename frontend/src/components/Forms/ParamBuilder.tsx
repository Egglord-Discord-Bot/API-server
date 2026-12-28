import { LabelledInputField } from '@egglord-discord-bot/components';
import { type SubmitEvent, useState } from 'react';
import type { ParamAPIEndpoint } from '@/types';
import API from '@/services';

interface Props {
  EndpointParam: ParamAPIEndpoint[]
  endpointPath: string
  disabled?: boolean
  onResponseChange: (response: unknown) => void
  onRequestStateChange: (loading: boolean, responseTime: number) => void
}

type ParameterValue = string | File | undefined

function renderInput(parameter: ParamAPIEndpoint, value: ParameterValue, onValueChange: (value: ParameterValue) => void) {
	const stringValue = typeof value === 'string' ? value : '';

	switch (parameter.type) {
		case 'string':
			if ((parameter.enum?.length ?? 0) >= 1) {
				return (
					<div>
						<label className="block mb-2 text-sm font-medium text-gray-900">{parameter.name}:</label>
						<div className="relative">
							<select className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20" id={parameter.name} name={parameter.name} value={stringValue} onChange={event => onValueChange(event.currentTarget.value)} aria-label="Select a value">
								{parameter.enum?.map(option => (
									<option value={option} key={option}>{option}</option>
								))}
							</select>
						</div>
					</div>
				);
			}
			return <LabelledInputField title={parameter.name} name={parameter.name} value={stringValue} onChange={event => onValueChange(event.currentTarget.value)} autocomplete='off' />;
		case 'number':
			return <LabelledInputField title={parameter.name} name={parameter.name} value={stringValue} onChange={event => onValueChange(event.currentTarget.value)} type="number" autocomplete='off' />;
		case 'file':
			return <input type="file" accept="image/*" className="block w-full text-sm text-slate-900 file:mr-4 file:rounded-lg file:border-0 file:bg-blue-50 file:px-4 file:py-2 file:font-medium file:text-blue-700 hover:file:bg-blue-100" name={parameter.name} id={parameter.name} required={parameter.required} onChange={event => onValueChange(event.currentTarget.files?.[0])} />;
	}
}

export default function ParamBuilder({ EndpointParam, endpointPath, disabled = false, onResponseChange, onRequestStateChange }: Props) {
	const [isSending, setIsSending] = useState(false);
	const [parameterValues, setParameterValues] = useState<Record<string, ParameterValue>>(() =>
		Object.fromEntries(EndpointParam.map(parameter => {
			const initialValue = parameter.type === 'string' && parameter.enum?.length
				? parameter.default ?? parameter.enum[0]
				: parameter.type === 'number' ? parameter.default : '';
			return [parameter.name, String(initialValue ?? '')];
		})),
	);

	async function sendRequest(e: SubmitEvent) {
		e.preventDefault();
		if (disabled || isSending) return;
		setIsSending(true);
		onResponseChange('');
		onRequestStateChange(true, 0);
		const startedAt = Date.now();
		try {
			const params = new URLSearchParams();
			const formData = new FormData();
			let hasFile = false;

			EndpointParam.forEach(parameter => {
				const value = parameterValues[parameter.name];
				if (value instanceof File) {
					formData.append(parameter.name, value);
					hasFile = true;
				} else if (typeof value === 'string' && value.length > 0) {
					params.set(parameter.name, value);
				}
			});

			const missingImage = EndpointParam.find(parameter => {
				const imageInput = /^image\d+$/.test(parameter.name);
				const nsfwInput = endpointPath === '/api/nsfw/check' && parameter.name === 'url';
				if (!parameter.required || (!imageInput && !nsfwInput)) return false;
				const fileName = imageInput ? parameter.name.replace(/^image/, 'file') : 'file';
				return !params.has(parameter.name) && !formData.has(fileName);
			});
			if (missingImage) {
				throw new Error(`Provide a URL or choose a file for ${missingImage.name}.`);
			}
			const query = params.toString();
			if (endpointPath === '/api/nsfw/check' && hasFile) {
				const generated = await fetch(`${endpointPath}${query ? `?${query}` : ''}`, {
					method: 'POST',
					body: formData,
					credentials: 'include',
				});
				if (!generated.ok) {
					const error = await generated.json().catch(() => undefined) as { error?: string } | undefined;
					throw new Error(error?.error ?? 'Failed to check image.');
				}
				const result: unknown = await generated.json();
				onResponseChange(result);
			} else if (endpointPath.startsWith('/api/image') && hasFile) {
				const generated = await fetch(`${endpointPath}${query ? `?${query}` : ''}`, {
					method: 'POST',
					body: formData,
					credentials: 'include',
				});
				if (!generated.ok) {
					const error = await generated.json().catch(() => undefined) as { error?: string } | undefined;
					throw new Error(error?.error ?? 'Failed to generate image.');
				}
				onResponseChange(URL.createObjectURL(await generated.blob()));
			} else if (endpointPath.startsWith('/api/image')) {
				onResponseChange(`${endpointPath}${query ? `?${query}` : ''}`);
			} else {
				const generated = await API.ADMIN.getGeneratedResponse(`${endpointPath}${query ? `?${query}` : ''}`);
				onResponseChange(generated);
			}
		} catch (err) {
			onResponseChange(err instanceof Error ? { error: err.message } : { error: 'An error has occurred' });
		} finally {
			setIsSending(false);
			onRequestStateChange(false, Date.now() - startedAt);
		}
	}

	return (
		<form onSubmit={sendRequest}>
			{EndpointParam.map(e => (
				<div className='mb-4' key={e.name}>
					{renderInput(e, parameterValues[e.name], value => {
						setParameterValues(current => ({ ...current, [e.name]: value }));
					})}
					{e.description && (
						<p className="mt-1 text-xs text-slate-500">
							{e.description}
						</p>
					)}
				</div>
			))}
			<div className="mt-6 flex justify-end">
				<button type="submit" className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60" disabled={disabled || isSending}>
					{isSending ? 'Sending…' : 'Send'}
				</button>
			</div>
		</form>
	);
}
