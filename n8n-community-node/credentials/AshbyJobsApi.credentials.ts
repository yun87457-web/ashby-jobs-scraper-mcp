import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
	Icon,
} from 'n8n-workflow';

const RAPIDAPI_HOST = 'ashby-jobs-scraper-global-careers-api.p.rapidapi.com';

export class AshbyJobsApi implements ICredentialType {
	name = 'ashbyJobsApi';

	displayName = 'Ashby Jobs & Teams (RoleSignal) API';

	icon: Icon = { light: 'file:ashbyjobs.svg', dark: 'file:ashbyjobs.dark.svg' };

	documentationUrl = 'https://rapidapi.com/HYunLe/api/ashby-jobs-scraper-global-careers-api';

	properties: INodeProperties[] = [
		{
			displayName: 'RapidAPI Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'Your RapidAPI key subscribed to Ashby Jobs & Teams (RoleSignal). The free plan includes monthly trial calls.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'x-rapidapi-key': '={{$credentials.apiKey}}',
				'x-rapidapi-host': RAPIDAPI_HOST,
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: `https://${RAPIDAPI_HOST}`,
			url: '/detect',
			method: 'GET',
			qs: {
				company: 'openai.com',
			},
		},
	};
}
