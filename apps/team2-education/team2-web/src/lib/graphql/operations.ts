/**
 * GraphQL query/mutation definitions
 * Auto-generated types live in ./__generated__/types.ts (run: npm run codegen)
 */
import { gql } from '@apollo/client';

// ── Auth ──────────────────────────────────────────────────────────────────────
export const LOGIN_MUTATION = gql`
  mutation Login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user {
        id
        name
        email
        role
      }
    }
  }
`;

export const SIGNUP_MUTATION = gql`
  mutation Signup($input: SignupInput!) {
    signup(input: $input) {
      token
      user {
        id
        name
        email
        role
      }
    }
  }
`;

export const ME_QUERY = gql`
  query Me($id: ID!) {
    me(id: $id) {
      id
      name
      email
      role
    }
  }
`;

// ── Teachers ──────────────────────────────────────────────────────────────────
export const TEACHERS_QUERY = gql`
  query Teachers {
    teachers {
      id
      name
      subject
      bio
      color
      subscriberCount
      avgRating
      profileImage
      lessons {
        id
        title
        type
        label
      }
    }
  }
`;

export const TEACHER_QUERY = gql`
  query Teacher($id: ID!) {
    teacher(id: $id) {
      id
      name
      subject
      bio
      color
      subscriberCount
      avgRating
      aiTopic
      aiScope
      aiApproach
      aiTarget
      aiPrerequisites
      profileImage
      lessons {
        id
        title
        description
        type
        label
        url
      }
    }
  }
`;

export const TEACHER_STATS_QUERY = gql`
  query TeacherStats($teacherId: ID!) {
    teacherStats(teacherId: $teacherId) {
      totalSubscribers
      totalLessons
      totalReviews
      avgRating
      profileViews
      avgQuizScore
    }
  }
`;

export const LESSON_WATCH_STATS_QUERY = gql`
  query LessonWatchStats($teacherId: ID!) {
    lessonWatchStats(teacherId: $teacherId) {
      lessonId
      title
      label
      avgWatchSeconds
      totalWatchSeconds
      viewCount
      uniqueStudentCount
    }
  }
`;

export const RECORD_PROFILE_VIEW_MUTATION = gql`
  mutation RecordProfileView($teacherId: ID!) {
    recordProfileView(teacherId: $teacherId)
  }
`;

export const RECORD_WATCH_TIME_MUTATION = gql`
  mutation RecordWatchTime($lessonId: ID!, $teacherId: ID!, $studentId: ID!, $watchedSeconds: Int!) {
    recordWatchTime(lessonId: $lessonId, teacherId: $teacherId, studentId: $studentId, watchedSeconds: $watchedSeconds)
  }
`;

// ── Enrollments ───────────────────────────────────────────────────────────────
export const ENROLL_MUTATION = gql`
  mutation Enroll($studentId: ID!, $teacherId: ID!) {
    enroll(studentId: $studentId, teacherId: $teacherId) {
      id
      studentId
      teacherId
      progress
    }
  }
`;

export const UNENROLL_MUTATION = gql`
  mutation Unenroll($studentId: ID!, $teacherId: ID!) {
    unenroll(studentId: $studentId, teacherId: $teacherId)
  }
`;

export const IS_ENROLLED_QUERY = gql`
  query IsEnrolled($studentId: ID!, $teacherId: ID!) {
    isEnrolled(studentId: $studentId, teacherId: $teacherId)
  }
`;

export const SUBSCRIBED_TEACHERS_QUERY = gql`
  query SubscribedTeachers($studentId: ID!) {
    subscribedTeachers(studentId: $studentId) {
      id
      name
      subject
      color
      avgRating
      subscriberCount
      lessons {
        id
        title
        type
        label
      }
    }
  }
`;

export const SUBSCRIBERS_QUERY = gql`
  query Subscribers($teacherId: ID!) {
    subscribers(teacherId: $teacherId) {
      id
      name
      progress
      enrolledAt
    }
  }
`;

export const UPDATE_PROGRESS_MUTATION = gql`
  mutation UpdateProgress($studentId: ID!, $teacherId: ID!, $progress: Int!) {
    updateProgress(studentId: $studentId, teacherId: $teacherId, progress: $progress) {
      id
      progress
    }
  }
`;

// ── Sync ──────────────────────────────────────────────────────────────────────
export const SYNC_USER_MUTATION = gql`
  mutation SyncUser($clerkId: String!, $name: String!, $email: String!, $role: String!) {
    syncUser(clerkId: $clerkId, name: $name, email: $email, role: $role) {
      id
      name
      email
      role
    }
  }
`;

// ── Teacher Profile ───────────────────────────────────────────────────────────
export const UPDATE_TEACHER_MUTATION = gql`
  mutation UpdateTeacher($teacherId: ID!, $subject: String, $bio: String, $color: String) {
    updateTeacher(teacherId: $teacherId, subject: $subject, bio: $bio, color: $color) {
      id
      name
      subject
      bio
      color
    }
  }
`;

export const UPDATE_TEACHER_IMAGE_MUTATION = gql`
  mutation UpdateTeacherImage($teacherId: ID!, $profileImage: String!) {
    updateTeacherImage(teacherId: $teacherId, profileImage: $profileImage) {
      id
      profileImage
    }
  }
`;

export const UPDATE_TEACHER_AI_MUTATION = gql`
  mutation UpdateTeacherAI(
    $teacherId: ID!
    $aiTopic: String!
    $aiScope: String!
    $aiApproach: String!
    $aiTarget: String!
    $aiPrerequisites: String!
  ) {
    updateTeacherAI(
      teacherId: $teacherId
      aiTopic: $aiTopic
      aiScope: $aiScope
      aiApproach: $aiApproach
      aiTarget: $aiTarget
      aiPrerequisites: $aiPrerequisites
    ) {
      id
      aiTopic
      aiScope
      aiApproach
      aiTarget
      aiPrerequisites
    }
  }
`;

// ── AI Chat ───────────────────────────────────────────────────────────────────
export const SEND_CHAT_MESSAGE_MUTATION = gql`
  mutation SendChatMessage($teacherId: ID!, $studentId: ID!, $content: String!) {
    sendChatMessage(teacherId: $teacherId, studentId: $studentId, content: $content) {
      id
      role
      content
      createdAt
    }
  }
`;

export const CHAT_MESSAGES_QUERY = gql`
  query ChatMessages($sessionId: ID!) {
    chatMessages(sessionId: $sessionId) {
      id
      role
      content
      createdAt
    }
  }
`;

export const CHAT_SESSION_QUERY = gql`
  query ChatSession($teacherId: ID!, $studentId: ID!) {
    chatSession(teacherId: $teacherId, studentId: $studentId) {
      id
    }
  }
`;

// ── Reviews ───────────────────────────────────────────────────────────────────
export const REVIEWS_QUERY = gql`
  query Reviews($teacherId: ID!) {
    reviews(teacherId: $teacherId) {
      id
      rating
      text
      studentName
      createdAt
    }
  }
`;

export const ADD_REVIEW_MUTATION = gql`
  mutation AddReview($teacherId: ID!, $studentId: ID!, $rating: Int!, $text: String!) {
    addReview(teacherId: $teacherId, studentId: $studentId, rating: $rating, text: $text) {
      id
      rating
      text
      studentName
      createdAt
    }
  }
`;

// ── Student Dashboard ─────────────────────────────────────────────────────────
export const STUDENT_DASHBOARD_QUERY = gql`
  query StudentDashboard($studentId: ID!) {
    subscribedTeachers(studentId: $studentId) {
      id
      name
      subject
      color
      profileImage
      avgRating
      subscriberCount
      lessons {
        id
        title
        label
      }
    }
    enrollments(studentId: $studentId) {
      id
      teacherId
      progress
      avgQuizScore
    }
  }
`;

// ── Quiz ──────────────────────────────────────────────────────────────────────
export const TEACHER_QUIZZES_QUERY = gql`
  query TeacherQuizzes($teacherId: ID!) {
    quizzes(teacherId: $teacherId) {
      id
      label
      title
      createdAt
      questions { id question options correctAnswer }
    }
  }
`;

export const QUIZ_QUERY = gql`
  query Quiz($teacherId: ID!, $label: String!) {
    quiz(teacherId: $teacherId, label: $label) {
      id
      label
      title
      createdAt
      questions { id question options correctAnswer }
    }
  }
`;

export const GENERATE_QUIZ_MUTATION = gql`
  mutation GenerateQuiz($teacherId: ID!, $label: String!, $context: String!) {
    generateQuiz(teacherId: $teacherId, label: $label, context: $context) {
      id
      label
      title
      createdAt
      questions { id question options correctAnswer }
    }
  }
`;

export const SUBMIT_QUIZ_ATTEMPT_MUTATION = gql`
  mutation SubmitQuizAttempt($quizId: ID!, $studentId: ID!, $answers: String!) {
    submitQuizAttempt(quizId: $quizId, studentId: $studentId, answers: $answers) {
      id
      score
      completedAt
    }
  }
`;

export const QUIZ_ATTEMPTS_QUERY = gql`
  query QuizAttempts($quizId: ID!, $studentId: ID!) {
    quizAttempts(quizId: $quizId, studentId: $studentId) {
      id
      score
      completedAt
    }
  }
`;

export const UPDATE_QUIZ_QUESTION_MUTATION = gql`
  mutation UpdateQuizQuestion($id: ID!, $question: String, $options: [String!], $correctAnswer: String) {
    updateQuizQuestion(id: $id, question: $question, options: $options, correctAnswer: $correctAnswer) {
      id
      question
      options
      correctAnswer
    }
  }
`;

// ── Community ─────────────────────────────────────────────────────────────────
export const COMMUNITY_MESSAGES_QUERY = gql`
  query CommunityMessages($teacherId: ID!) {
    communityMessages(teacherId: $teacherId) {
      id
      userId
      userName
      text
      createdAt
    }
  }
`;

export const ADD_COMMUNITY_MESSAGE_MUTATION = gql`
  mutation AddCommunityMessage($teacherId: ID!, $userId: ID!, $text: String!) {
    addCommunityMessage(teacherId: $teacherId, userId: $userId, text: $text) {
      id
      userId
      userName
      text
      createdAt
    }
  }
`;
