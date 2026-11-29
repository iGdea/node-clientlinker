import type { IncomingMessage } from 'http';
import type { Client, Linker } from 'clientlinker';

export interface CheckOptions {
	linker: Linker;
	client: Client;
	action: string;
	serverRouterTime: Date;
	headers: Record<string, any>;
	body: any;
	query: Record<string, any>;
	originalRaw: string;
}

export interface RouteOutput {
	statusCode?: number;
	data?: any;
}

export type RouteRequest = IncomingMessage & { query: Record<string, any> };

export interface ExpressResponse {
	statusCode: number;
	set(field: string, value: any): any;
	json(body: any): any;
}

export interface KoaContext {
	req: RouteRequest;
	response: {
		statusCode: number;
		type: string;
		body: any;
		set(field: string, value: any): any;
	};
}

export type Next = () => any;

export interface AesObj {
	encrypt(content: string): string;
	decrypt(content: string): string;
}