import axios from 'axios';

// Turn any API error into a short message we can show to the user
export function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) return 'Server not reachable. Please check your connection and try again.';
    const serverMessage = (err.response.data as { message?: string } | undefined)?.message;
    return serverMessage || `Request failed (${err.response.status}). Please try again.`;
  }
  return 'Something went wrong. Please try again.';
}
