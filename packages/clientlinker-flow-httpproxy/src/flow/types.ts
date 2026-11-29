export interface RequestBody {
	query: any;
	body: any;
	options: any;
	env: Record<string, any>;
}

export interface RequestParams {
	url: string;
	body: string;
	headers: Record<string, any>;
	proxy: any;
	time: boolean;
	random: number;
}
