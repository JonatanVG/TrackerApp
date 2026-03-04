interface post {
  id: number;
}

export default async function usePostNewTour(id: number) {
  const loc = `http://jonatan.serv.imavgs.no/api/v1/tracker/tour`;
  try {
    const newPost: post = {
      id: id
    }
    const response = await fetch(loc, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(newPost)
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
    console.error('Error posting cur tour:', err);
  }
}