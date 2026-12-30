// The shop is in Denver, and so is its server.
process.env.TZ = 'America/Denver';

const { default: ports } = await import('../../ports.json');
const { createApp } = await import('./app');
const { resetData } = await import('./seed');

resetData();
const port = ports.shopApi;
createApp().listen(port, '127.0.0.1', () => console.log(`Toolshed API on http://localhost:${port}`));

export {};
