import Map "mo:core/Map";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Nat "mo:core/Nat";
import Time "mo:core/Time";



actor {
  type UserProfile = {
    name : Text;
    role : Text;
    skills : [Text];
    riskScore : Nat;
  };

  type PersistentQuizResult = {
    score : Nat;
    timestamp : Time.Time;
    skillScores : Map.Map<Text, Nat>;
  };

  // View type for query methods
  type QuizResultView = {
    score : Nat;
    timestamp : Time.Time;
    skillScores : [(Text, Nat)];
  };

  type LearningPath = {
    currentPhase : Nat;
    completedSteps : [Nat];
  };

  type JobMatch = {
    title : Text;
    company : Text;
    matchPercentage : Nat;
  };

  let subscribers = Map.empty<Text, ()>();
  var visits = 0;

  let userProfiles = Map.empty<Principal, UserProfile>();
  let quizResults = Map.empty<Principal, PersistentQuizResult>();
  let learningPaths = Map.empty<Principal, LearningPath>();
  let jobMatches = Map.empty<Principal, [JobMatch]>();

  public shared ({ caller }) func subscribe(email : Text) : async () {
    if (subscribers.containsKey(email)) {
      Runtime.trap("Email is already subscribed.");
    };
    subscribers.add(email, ());
  };

  public shared ({ caller }) func recordVisit() : async Nat {
    visits += 1;
    visits;
  };

  public query ({ caller }) func getVisitCount() : async Nat {
    visits;
  };

  public query ({ caller }) func getSubscribers() : async [Text] {
    subscribers.keys().toArray();
  };

  // BI Platform functions
  public shared ({ caller }) func saveUserProfile(name : Text, role : Text, skills : [Text], riskScore : Nat) : async () {
    if (riskScore > 100) {
      Runtime.trap("Risk score must be between 0 and 100");
    };
    let profile : UserProfile = { name; role; skills; riskScore };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getUserProfile() : async ?UserProfile {
    userProfiles.get(caller);
  };

  public shared ({ caller }) func saveQuizResult(score : Nat, skillScoresRaw : [(Text, Nat)]) : async () {
    let skillScores = Map.empty<Text, Nat>();
    for ((skill, val) in skillScoresRaw.values()) {
      skillScores.add(skill, val);
    };

    let result : PersistentQuizResult = {
      score;
      timestamp = Time.now();
      skillScores;
    };
    quizResults.add(caller, result);
  };

  // Converts persistent skillScores map to array for compatibility
  public query ({ caller }) func getQuizResult() : async ?QuizResultView {
    switch (quizResults.get(caller)) {
      case (null) { null };
      case (?result) {
        ?{
          score = result.score;
          timestamp = result.timestamp;
          skillScores = result.skillScores.toArray();
        };
      };
    };
  };

  public shared ({ caller }) func saveLearningPath(currentPhase : Nat, completedSteps : [Nat]) : async () {
    let path : LearningPath = {
      currentPhase;
      completedSteps;
    };
    learningPaths.add(caller, path);
  };

  public query ({ caller }) func getLearningPath() : async ?LearningPath {
    learningPaths.get(caller);
  };

  public shared ({ caller }) func saveJobMatches(matches : [JobMatch]) : async () {
    jobMatches.add(caller, matches);
  };

  public query ({ caller }) func getJobMatches() : async [JobMatch] {
    switch (jobMatches.get(caller)) {
      case (null) {
        // Provide default mock data if no matches found
        [
          {
            title = "Software Engineer";
            company = "Acme Corp";
            matchPercentage = 85;
          },
          {
            title = "Product Manager";
            company = "InnovateX";
            matchPercentage = 78;
          },
        ];
      };
      case (?matches) { matches };
    };
  };
};
