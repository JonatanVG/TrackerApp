interface ApiResponse {
  success: boolean;
  message?: string;
  data?: any;
}

async function postData(entry: GpsEntry): Promise<ApiResponse> {
  const loc = 'http://jonatan.serv.imavgs.no/api/v1/tracker'
  const transformed = {
    latitude: entry.LATITUDE,
    longitude: entry.LONGITUDE,
    tourID: entry.TOURID,
    recordTime: entry.RECORDTIME
      ? new Date(entry.RECORDTIME).toISOString().replace("T", " ").replace("Z", "")
      : new Date().toISOString().replace("T", " ").replace("Z", "")
  };
  console.log("Attempting to send payload:", transformed)

  try {
    const response = await fetch(loc, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(transformed)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const responseData = await response.json();

    return {
      success: true,
      data: responseData
    };
  } catch (err) {
    console.error('Error posting tracker data:', err);

    return {
      success: false,
      message: err instanceof Error ? err.message : 'Unknown error occurred'
    };
  }
}

export default postData;