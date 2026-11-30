import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import { DIRECT_CONVERSATION_LISTING_ID } from '../../../application/conversation-key';
import type { RelatedListingSnapshot } from '../../../domain/related-listing-snapshot';
import type { ParticipantProfileSnapshot } from '../../../domain/participant-profile-snapshot';
import type { ParticipantRole } from '../../../domain/participant-role';

const RelatedListingSchema = new MongooseSchema<RelatedListingSnapshot>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    price: { type: String, required: true },
    location: { type: String, required: true },
    image: { type: String, required: true },
    bedrooms: { type: Number },
    area: { type: Number },
    verified: { type: Boolean },
  },
  { _id: false },
);

@Schema({ timestamps: true })
export class Conversation {
  @Prop({ type: [String], required: true, index: true })
  participantIds!: string[];

  @Prop({ required: true })
  participantKey!: string;

  @Prop({ required: true, default: DIRECT_CONVERSATION_LISTING_ID })
  listingId!: string;

  @Prop({ type: RelatedListingSchema })
  listing?: RelatedListingSnapshot;

  @Prop()
  lastMessage?: string;

  @Prop()
  lastMessageAt?: Date;

  @Prop()
  lastMessageSenderId?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId })
  lastMessageId?: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId })
  lastAppliedMessageId?: Types.ObjectId;

  @Prop({ type: Object, default: {} })
  unreadCounts!: Record<string, number>;

  // Per-user soft delete; no own index: a compound with participantIds (also an array) is not allowed and
  // the {participantIds, updatedAt} index already narrows the list query.
  @Prop({ type: [String], default: [] })
  hiddenFor!: string[];

  // Per-user cut-off: messages created at or before it are not shown to that user.
  @Prop({ type: Object })
  clearedAt?: Record<string, Date>;

  @Prop({ type: Object })
  lastReadAt?: Record<string, Date>;

  @Prop({ type: Object, default: {} })
  participantProfiles!: Record<string, ParticipantProfileSnapshot>;

  @Prop({ type: Object, default: {} })
  participantRoles!: Record<string, ParticipantRole>;
}

export type ConversationDocument = HydratedDocument<Conversation>;
export const ConversationSchema = SchemaFactory.createForClass(Conversation);

ConversationSchema.index(
  { participantKey: 1, listingId: 1 },
  { unique: true },
);
ConversationSchema.index({ participantIds: 1, updatedAt: -1 });
