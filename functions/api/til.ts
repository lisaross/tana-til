export interface Env {
  GITHUB_TOKEN: string;
  WEBHOOK_SECRET: string;
  REPO_OWNER: string;
  REPO_NAME: string;
}

interface TILPayload {
  insight: string;
  context?: string;
  tags?: string[];
  source?: string;
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  // Verify webhook secret
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || authHeader !== `Bearer ${env.WEBHOOK_SECRET}`) {
    return new Response('Unauthorized', { status: 401 });
  }

  try {
    const payload: TILPayload = await request.json();
    
    // Validate required fields
    if (!payload.insight) {
      return new Response('Missing required field: insight', { status: 400 });
    }

    // Get current date and time
    const now = new Date();
    const date = now.toISOString().split('T')[0];
    const time = now.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });

    // Create the TIL entry
    const tilEntry = {
      time,
      content: payload.insight,
      tags: payload.tags || [],
      source: payload.source
    };

    // Get existing content for today (if any)
    const filePath = `src/content/tils/${date}.json`;
    let dayContent = { date, entries: [] };
    let sha: string | undefined;
    
    try {
      // Try to get existing file
      const getFileResponse = await fetch(
        `https://api.github.com/repos/${env.REPO_OWNER}/${env.REPO_NAME}/contents/${filePath}`,
        {
          headers: {
            'Authorization': `Bearer ${env.GITHUB_TOKEN}`,
            'Accept': 'application/vnd.github.v3+json',
          }
        }
      );

      if (getFileResponse.ok) {
        const fileData = await getFileResponse.json();
        sha = fileData.sha;
        const content = atob(fileData.content);
        dayContent = JSON.parse(content);
      }
    } catch (e) {
      // File doesn't exist yet, that's fine
    }

    // Add new entry
    dayContent.entries.push(tilEntry);

    // Create or update the file
    const fileContent = JSON.stringify(dayContent, null, 2);
    const encodedContent = btoa(fileContent);

    const requestBody: any = {
      message: `Add TIL: ${payload.insight.substring(0, 50)}...`,
      content: encodedContent,
      branch: 'main'
    };

    // Include SHA if updating existing file
    if (sha) {
      requestBody.sha = sha;
    }

    const updateResponse = await fetch(
      `https://api.github.com/repos/${env.REPO_OWNER}/${env.REPO_NAME}/contents/${filePath}`,
      {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${env.GITHUB_TOKEN}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      }
    );

    if (!updateResponse.ok) {
      const error = await updateResponse.text();
      console.error('GitHub API error:', error);
      return new Response(`Failed to update GitHub: ${error}`, { status: 500 });
    }

    return new Response(JSON.stringify({
      success: true,
      message: 'TIL added successfully',
      date,
      time
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Webhook error:', error);
    return new Response(`Internal error: ${error.message}`, { status: 500 });
  }
};