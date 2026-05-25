import type { Response } from "express";

const clients: Set<Response> = new Set();

export function addAdminClient(res: Response): void {
  clients.add(res);
}

export function removeAdminClient(res: Response): void {
  clients.delete(res);
}

export function broadcast(event: string, data: object): void {
  const msg = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  clients.forEach((res) => {
    try {
      res.write(msg);
    } catch {
      clients.delete(res);
    }
  });
}
