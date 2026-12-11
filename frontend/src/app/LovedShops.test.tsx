import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import LovedShops, { type Shop } from './LovedShops';

const push = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
}));
vi.mock('next/link', () => ({
  __esModule: true,
  default: (props: React.AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...props} />,
}));

let root: Root;
let container: HTMLDivElement;
let responses: ((response: Response) => void)[];
const shops: Shop[] = [
  {
    id: 'shop-1',
    name: "Lena's shop",
    owner: { id: 'user-1', name: 'Lena K.', avatarUrl: null },
    itemCount: 4,
  },
  {
    id: 'shop-2',
    name: "Omar's shop",
    owner: { id: 'user-2', name: 'Omar M.', avatarUrl: 'https://example.com/omar.jpg' },
    itemCount: 3,
  },
];

const reply = async (index: number, response: Response) => {
  await act(async () => responses[index](response));
};

const click = async (label: string) => {
  const button = [...container.querySelectorAll('button')].find((item) =>
    item.textContent?.includes(label)
  );
  expect(button, label).toBeDefined();
  await act(async () => button?.click());
};

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  push.mockReset();
  responses = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise<Response>((resolve) => responses.push(resolve)))
  );
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

it('renders server-provided shops without fetching and navigates to /shops/[id] on click', async () => {
  await act(async () => root.render(<LovedShops initialShops={shops} />));

  expect(fetch).not.toHaveBeenCalled();
  expect(container.textContent).toContain("Lena's shop");
  expect(container.textContent).toContain('4 items');
  expect(container.textContent).toContain("Omar's shop");
  expect(container.querySelector('img')?.getAttribute('src')).toBe('https://example.com/omar.jpg');

  await click("Lena's shop");
  expect(push).toHaveBeenLastCalledWith('/shops/shop-1');
});

it('renders inline error for initialError and retries via client fetch', async () => {
  await act(async () => root.render(<LovedShops initialError />));

  expect(fetch).not.toHaveBeenCalled();
  expect(container.querySelector('[role="alert"]')?.textContent).toContain('Please try again');

  await click('Try again');
  expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
  await reply(0, Response.json({ shops }));

  expect(container.querySelector('[role="alert"]')).toBeNull();
  expect(container.textContent).toContain("Lena's shop");
});

it('shows an empty message when initialShops is empty', async () => {
  await act(async () => root.render(<LovedShops initialShops={[]} />));

  expect(container.textContent).toContain('No shops are open yet.');
  expect(container.querySelector('[role="alert"]')).toBeNull();
});

it('links to /shops and retries with take when used as the home page row', async () => {
  await act(async () => root.render(<LovedShops initialError take={4} showSeeAll />));

  expect(container.querySelector('h2')?.textContent).toContain('shops we love');
  expect(container.querySelector('a[href="/shops"]')).not.toBeNull();

  await click('Try again');
  expect(vi.mocked(fetch).mock.calls[0][0]).toContain('/shops?take=4');
});

it('renders as the all-shops page: h1, no see-all link, retries without take', async () => {
  await act(async () => root.render(<LovedShops initialError asPage />));

  expect(container.querySelector('h1')?.textContent).toContain('all shops');
  expect(container.querySelector('a[href="/shops"]')).toBeNull();

  await click('Try again');
  const url = String(vi.mocked(fetch).mock.calls[0][0]);
  expect(url).toMatch(/\/shops$/);
});
