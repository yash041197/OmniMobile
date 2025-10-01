import superjson from 'superjson';
import { checkSystemHealth } from '../helpers/systemHealth';
import { OutputType } from './health_GET.schema';

export async function handle(request: Request) {
  try {
    const healthStatus = await checkSystemHealth();

    const overallStatus = healthStatus.status;
    let httpStatus = 200;

    if (overallStatus === 'error') {
      httpStatus = 503; // Service Unavailable
    }

    return new Response(superjson.stringify(healthStatus satisfies OutputType), {
      status: httpStatus,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    });
  } catch (error) {
    console.error('Critical error in health check endpoint:', error);
    const responseBody = {
      status: 'error',
      timestamp: new Date().toISOString(),
      error: error instanceof Error ? error.message : 'An unknown error occurred during the health check.',
    };
    return new Response(superjson.stringify(responseBody), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
}