interface HealthResponse {
  status: string;
  database: string;
  detail?: string;
}

interface Item {
  id: number;
  name: string;
  created_at: string;
}

interface ItemCreate {
  name: string;
}

export async function getHealth(): Promise<HealthResponse> {
  const response = await fetch('/api/health');
  if (!response.ok) {
    throw new Error(`Health check failed: ${response.status}`);
  }
  return response.json();
}

export async function getItems(): Promise<Item[]> {
  const response = await fetch('/api/items');
  if (!response.ok) {
    throw new Error(`Failed to fetch items: ${response.status}`);
  }
  return response.json();
}

export async function createItem(name: string): Promise<Item> {
  const response = await fetch('/api/items', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name } as ItemCreate),
  });
  if (!response.ok) {
    throw new Error(`Failed to create item: ${response.status}`);
  }
  return response.json();
}
