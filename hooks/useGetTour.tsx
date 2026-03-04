export default async function useGetTour() {
  const loc = `http://jonatan.serv.imavgs.no/api/v1/tracker/tour`;
  try {
    const response = await fetch(loc);
    const data = await response.json();

    console.debug('debug for get tour response:', data[0][0].ID);
    return data[0][0].ID;
  } catch (err) {
    console.error('Error getting cur tour:', err);
  }
}