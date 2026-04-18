export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const repo = searchParams.get("repo");

  if (!repo) {
    return Response.json({ error: "repo parameter required" }, { status: 400 });
  }

  const githubToken = process.env.GITHUB_TOKEN;
  if (!githubToken) {
    return Response.json({ error: "GitHub config missing" }, { status: 500 });
  }

  const headers = {
    Authorization: `Bearer ${githubToken}`,
    Accept: "application/vnd.github.v3+json",
  };

  try {
    // Check the latest Pages build
    const buildRes = await fetch(
      `https://api.github.com/repos/${repo}/pages/builds/latest`,
      { headers }
    );

    if (!buildRes.ok) {
      // Pages might not have a build yet
      return Response.json({ status: "building", message: "Waiting for build to start..." });
    }

    const build = await buildRes.json();

    // build.status: "built" | "building" | "errored" | "queued"
    if (build.status === "built") {
      // Double-check the pages endpoint for the actual URL
      const pagesRes = await fetch(
        `https://api.github.com/repos/${repo}/pages`,
        { headers }
      );
      const pages = pagesRes.ok ? await pagesRes.json() : null;

      return Response.json({
        status: "built",
        url: pages?.html_url,
        message: "Site is live!",
      });
    }

    if (build.status === "errored") {
      return Response.json({
        status: "errored",
        message: build.error?.message || "Build failed",
      });
    }

    return Response.json({
      status: "building",
      message: build.status === "queued" ? "Build queued..." : "Building...",
    });
  } catch (error) {
    return Response.json({ status: "building", message: "Checking build status..." });
  }
}
