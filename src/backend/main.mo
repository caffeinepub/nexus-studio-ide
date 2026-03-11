import Time "mo:core/Time";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";

actor {
  type Project = {
    id : Nat;
    name : Text;
    language : Text;
    code : Text;
    timestamp : Time.Time;
  };

  type Message = {
    sender : Text;
    content : Text;
    timestamp : Time.Time;
  };

  type UserProfile = {
    name : Text;
    bio : Text;
  };

  module Project {
    public func compare(p1 : Project, p2 : Project) : Order.Order {
      return Text.compare(p1.name, p2.name);
    };
  };

  let projectStore = Map.empty<Nat, Project>();
  var nextProjectId = 0;

  let chatStore = Map.empty<Principal, [Message]>();
  let userProfileStore = Map.empty<Principal, UserProfile>();

  public shared ({ caller }) func createProject(name : Text, language : Text, code : Text) : async Nat {
    let id = nextProjectId;
    nextProjectId += 1;

    let project : Project = {
      id;
      name;
      language;
      code;
      timestamp = Time.now();
    };

    projectStore.add(id, project);
    id;
  };

  public shared ({ caller }) func updateProject(id : Nat, name : Text, language : Text, code : Text) : async () {
    switch (projectStore.get(id)) {
      case (null) { Runtime.trap("Project does not exist") };
      case (?_) {
        let project : Project = {
          id;
          name;
          language;
          code;
          timestamp = Time.now();
        };
        projectStore.add(id, project);
      };
    };
  };

  public shared ({ caller }) func deleteProject(id : Nat) : async () {
    switch (projectStore.get(id)) {
      case (null) { Runtime.trap("Project does not exist") };
      case (?_) {
        projectStore.remove(id);
      };
    };
  };

  public query ({ caller }) func getProject(id : Nat) : async Project {
    switch (projectStore.get(id)) {
      case (null) { Runtime.trap("Project does not exist") };
      case (?project) { project };
    };
  };

  public query ({ caller }) func getAllProjects() : async [Project] {
    projectStore.values().toArray().sort();
  };

  public shared ({ caller }) func updateUserProfile(name : Text, bio : Text) : async () {
    let userProfile : UserProfile = {
      name;
      bio;
    };
    userProfileStore.add(caller, userProfile);
  };

  public query ({ caller }) func getUserProfile() : async UserProfile {
    switch (userProfileStore.get(caller)) {
      case (null) { Runtime.trap("User profile does not exist") };
      case (?profile) { profile };
    };
  };

  public shared ({ caller }) func addMessage(sender : Text, content : Text) : async () {
    let newMessage : Message = {
      sender;
      content;
      timestamp = Time.now();
    };

    let currentMessages = switch (chatStore.get(caller)) {
      case (null) { [] };
      case (?messages) { messages };
    };

    chatStore.add(caller, currentMessages.concat([newMessage]));
  };

  public query ({ caller }) func getChatHistory() : async [Message] {
    switch (chatStore.get(caller)) {
      case (null) { [] };
      case (?messages) { messages };
    };
  };
};
