export async function POST(req: Request) {

  try {
    const audioBuffer = await req.arrayBuffer();

    const CHIMEGE_API =
      process.env.CHIMEGE_API ?? process.env.NEXT_PUBLIC_CHIMEGE_API;
    const CHIMEGE_URL =
      process.env.CHIMEGE_URL ?? process.env.NEXT_PUBLIC_CHIMEGE_URL;

    if (!CHIMEGE_API || !CHIMEGE_URL) {
      console.error('Missing CHIMEGE_API or CHIMEGE_URL environment variables');
      return Response.json(
        {
          error: 'Server environment variables for Chimege are not configured.',
        },
        { status: 500 },
      );
    }
    console.log('api key found');

    const uploadResponse = await fetch(`${CHIMEGE_URL}/stt-long`, {
      method: 'POST',
      body: audioBuffer,
      headers: {
        Token: CHIMEGE_API,
      },
    });
    if (!uploadResponse.ok) {
      const errText = await uploadResponse.text();
      console.error('Chimege upload failed:', uploadResponse.status, errText);
      return Response.json(
        {
          error: 'Chimege upload failed',
          status: uploadResponse.status,
          detail: errText,
        },
        { status: 502 },
      );
    }

    const uploadJson = await uploadResponse.json();
    console.log('upload response:', uploadJson);
    const { uuid } = uploadJson;
    // Replace the single fetch with a polling loop
    let transcriptedText;
    const maxAttempts = 300; // safety net: stop after 5 minutes (300 × 1s)

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const pollResponse = await fetch(`${CHIMEGE_URL}/stt-long-transcript`, {
        method: 'GET',
        headers: {
          Token: CHIMEGE_API,
          UUID: uuid,
        },
      });

      if (!pollResponse.ok) {
        const errText = await pollResponse.text();
        console.error(
          'Chimege transcript fetch failed:',
          pollResponse.status,
          errText,
        );
        return Response.json(
          {
            error: 'Chimege transcript fetch failed',
            status: pollResponse.status,
            detail: errText,
          },
          { status: 502 },
        );
      }

      const result = await pollResponse.json();
      console.log(`Poll attempt ${attempt + 1}:`, result);

      if (result.done) {
        // The food is ready! Serve it.
        transcriptedText = result;
        break;
      }

      // Not ready yet — wait 1 second before asking again
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    if (!transcriptedText) {
      return Response.json(
        { error: 'Transcription timed out after 5 minutes' },
        { status: 504 },
      );
    }

    return Response.json({ text: transcriptedText.transcription ?? '' });
  } catch (e) {
    console.error(e);
    return Response.json(
      {
        error:
          e instanceof Error
            ? e.message
            : typeof e === 'string'
              ? e
              : 'An unexpected error occurred.',
      },
      { status: 500 },
    );
  }
}
