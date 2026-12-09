declare module 'virtual:repository-status' {
  const status: {
    commit: string | null;
    committedAt: string | null;
    status: 'available' | 'unavailable';
    liveSyncVerified: false;
  };
  export default status;
}