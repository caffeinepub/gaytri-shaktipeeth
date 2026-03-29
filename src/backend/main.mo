import Time "mo:core/Time";
import Text "mo:core/Text";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Storage "blob-storage/Storage";
import Order "mo:core/Order";
import Array "mo:core/Array";
import MixinStorage "blob-storage/Mixin";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  type EventFields = {
    title : Text;
    description : Text;
    date : Int;
    location : Text;
    created : Time.Time;
  };

  type Announcement = {
    text : Text;
    date : Int;
  };

  type GalleryItemFields = {
    title : Text;
    captionHindi : Text;
    captionEnglish : Text;
    blob : Storage.ExternalBlob;
  };

  type AartiTimingsFields = {
    morningTime : Text;
    eveningTime : Text;
  };

  public type UserProfile = {
    name : Text;
  };

  let events = Map.empty<Text, EventFields>();
  let announcements = Map.empty<Text, Announcement>();
  let galleryItems = Map.empty<Text, GalleryItemFields>();
  let aartiTimings = Map.empty<Text, AartiTimingsFields>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Include prefabricated mixins for storage and authorization
  include MixinStorage();
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  func compareEventsByDate(a : ?EventFields, b : ?EventFields) : Order.Order {
    switch (a, b) {
      case (?eventA, ?eventB) {
        Int.compare(eventA.date, eventB.date);
      };
      case (null, ?_) { #less };
      case (?_, null) { #greater };
      case (null, null) { #equal };
    };
  };

  // User profile functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Event management
  public shared ({ caller }) func createEvent(event : EventFields) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create events");
    };
    events.add(event.title # Time.now().toText(), event);
  };

  public query func getAllEvents() : async [EventFields] {
    events.values().toArray();
  };

  // Announcement management
  public shared ({ caller }) func createAnnouncement(announcement : Announcement) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create announcements");
    };
    announcements.add(announcement.text, announcement);
  };

  public query func getAllAnnouncements() : async [Announcement] {
    announcements.values().toArray();
  };

  // Gallery management
  public shared ({ caller }) func addGalleryItem(item : GalleryItemFields) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add gallery items");
    };
    galleryItems.add(item.title # Time.now().toText(), item);
  };

  public query func getAllGalleryItems() : async [GalleryItemFields] {
    galleryItems.values().toArray();
  };

  // Aarti timings management
  public shared ({ caller }) func updateAartiTimings(timings : AartiTimingsFields) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create or update Aarti timings");
    };
    aartiTimings.add("default", timings);
  };

  public query func getAartiTimings() : async ?AartiTimingsFields {
    aartiTimings.get("default");
  };
};
