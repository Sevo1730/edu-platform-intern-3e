const endpoint =
  process.env.NEXT_PUBLIC_TEAM1_WEB_GRAPHQL_PROXY || '/api/team1-graphql';

class Team1ServiceUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'Team1ServiceUnavailableError';
  }
}

function toServiceUnavailableMessage(message?: string) {
  if (!message) return null;

  if (
    message.includes('Could not reach team1 education service') ||
    message.includes('did not return JSON') ||
    message.includes('Failed query:')
  ) {
    return message;
  }

  return null;
}

async function graphqlRequest<TData>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<TData> {
  let response: Response;

  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query,
        variables,
      }),
    });
  } catch {
    throw new Team1ServiceUnavailableError(
      `Could not reach team1-service at ${endpoint}. Start team1-education-service or set NEXT_PUBLIC_TEAM1_SERVICE_GRAPHQL_URL.`,
    );
  }

  const responseText = await response.text();
  const contentType = response.headers.get('Content-Type') || '';
  let data: { data?: TData; errors?: Array<{ message?: string }> } = {};

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      const preview = responseText.replace(/\s+/g, ' ').slice(0, 120);
      throw new Team1ServiceUnavailableError(
        `Expected JSON from ${endpoint}, got ${contentType || 'unknown content type'} instead. Response preview: ${preview}`,
      );
    }
  }

  if (!response.ok || data.errors) {
    const message = data.errors?.[0]?.message;
    const serviceUnavailableMessage = toServiceUnavailableMessage(message);

    if (serviceUnavailableMessage) {
      throw new Team1ServiceUnavailableError(serviceUnavailableMessage);
    }

    throw new Error(message || 'GraphQL request failed');
  }

  return data.data as TData;
}

export type Team1User = {
  id: string;
  firstName: string;
  email: string;
};

export type LearningProfile = {
  id: string;
  userId: string;
  mbtiType: string | null;
  preferredMode: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Problem = {
  id: string;
  userId: string;
  title: string;
  content: string;
  explanation: string | null;
  recommendedMode: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProblemAttempt = {
  id: string;
  userId: string;
  problemId: string;
  answer: string;
  isCorrect: boolean | null;
  feedback: string | null;
  createdAt: string;
};

export type TreeState = {
  id: string;
  level: number;
  experience: number;
  createdAt: string | null;
  updatedAt: string | null;
};

export async function syncUserToService(input: {
  firstName: string;
  email: string;
}) {
  try {
    const data = await graphqlRequest<{ createUser: Team1User }>(
      `
        mutation CreateUser($input: CreateUserInput!) {
          createUser(input: $input) {
            id
            firstName
            email
          }
        }
      `,
      { input },
    );

    return data.createUser;
  } catch (error) {
    if (
      error instanceof Team1ServiceUnavailableError ||
      (error instanceof Error && error.message.includes('Failed query:'))
    ) {
      return null;
    }

    throw error;
  }
}

export async function getUsers() {
  const data = await graphqlRequest<{ users: Team1User[] }>(
    `
      query Users {
        users {
          id
          firstName
          email
        }
      }
    `,
  );

  return data.users;
}

export async function getUserByEmail(email: string) {
  const data = await graphqlRequest<{ userByEmail: Team1User | null }>(
    `
      query UserByEmail($email: String!) {
        userByEmail(email: $email) {
          id
          firstName
          email
        }
      }
    `,
    { email },
  );

  return data.userByEmail;
}

export async function upsertLearningProfile(input: {
  userId: string;
  mbtiType?: string | null;
  preferredMode?: string | null;
}) {
  const data = await graphqlRequest<{ upsertLearningProfile: LearningProfile }>(
    `
      mutation UpsertLearningProfile($input: UpsertLearningProfileInput!) {
        upsertLearningProfile(input: $input) {
          id
          userId
          mbtiType
          preferredMode
          createdAt
          updatedAt
        }
      }
    `,
    { input },
  );

  return data.upsertLearningProfile;
}

export async function getLearningProfile(userId: string) {
  const data = await graphqlRequest<{
    learningProfile: LearningProfile | null;
  }>(
    `
      query LearningProfile($userId: ID!) {
        learningProfile(userId: $userId) {
          id
          userId
          mbtiType
          preferredMode
          createdAt
          updatedAt
        }
      }
    `,
    { userId },
  );

  return data.learningProfile;
}

export async function createProblem(input: {
  userId: string;
  title: string;
  content: string;
  explanation?: string | null;
  recommendedMode?: string | null;
}) {
  const data = await graphqlRequest<{ createProblem: Problem }>(
    `
      mutation CreateProblem($input: CreateProblemInput!) {
        createProblem(input: $input) {
          id
          userId
          title
          content
          explanation
          recommendedMode
          createdAt
          updatedAt
        }
      }
    `,
    { input },
  );

  return data.createProblem;
}

export async function getProblems(userId: string) {
  const data = await graphqlRequest<{ problems: Problem[] }>(
    `
      query Problems($userId: ID!) {
        problems(userId: $userId) {
          id
          userId
          title
          content
          explanation
          recommendedMode
          createdAt
          updatedAt
        }
      }
    `,
    { userId },
  );

  return data.problems;
}

export async function createProblemAttempt(input: {
  userId: string;
  problemId: string;
  answer: string;
  isCorrect?: boolean | null;
  feedback?: string | null;
}) {
  const data = await graphqlRequest<{ createProblemAttempt: ProblemAttempt }>(
    `
      mutation CreateProblemAttempt($input: CreateProblemAttemptInput!) {
        createProblemAttempt(input: $input) {
          id
          userId
          problemId
          answer
          isCorrect
          feedback
          createdAt
        }
      }
    `,
    { input },
  );

  return data.createProblemAttempt;
}

export async function getUserAttempts(userId: string) {
  const data = await graphqlRequest<{ userAttempts: ProblemAttempt[] }>(
    `
      query UserAttempts($userId: ID!) {
        userAttempts(userId: $userId) {
          id
          userId
          problemId
          answer
          isCorrect
          feedback
          createdAt
        }
      }
    `,
    { userId },
  );

  return data.userAttempts;
}

export async function getTree(userId: string) {
  const data = await graphqlRequest<{ tree: TreeState | null }>(
    `
      query Tree($userId: ID!) {
        tree(userId: $userId) {
          id
          level
          experience
          createdAt
          updatedAt
        }
      }
    `,
    { userId },
  );

  return data.tree;
}

export async function upsertTree(input: {
  userId: string;
  level: number;
  experience?: number;
}) {
  const data = await graphqlRequest<{ upsertTree: TreeState }>(
    `
      mutation UpsertTree($input: UpsertTreeInput!) {
        upsertTree(input: $input) {
          id
          level
          experience
          createdAt
          updatedAt
        }
      }
    `,
    { input },
  );

  return data.upsertTree;
}
