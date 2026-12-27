import EmbedHelper from "../../discord/private/EmbedHelper.js";
import GenericData from "../GenericData.js";
import HypixelDiscordChatBridgeError from "../../private/error.js";
import { ActionRowBuilder, ButtonBuilder, ComponentType, type GuildMember } from "discord.js";
import { toError } from "../../utils/asyncUtils.js";
import type InactivityManager from "./InactivityManager.js";
import type { BasicInactiveUserData, InactiveUserData } from "../../types/inactivity.js";

class InactiveUser extends GenericData<InactiveUserData> {
  readonly inactivityId: string;
  messageId?: string;
  readonly discordId: string;
  readonly reason: string;
  readonly start: number;
  readonly duration: number;
  constructor(
    data: BasicInactiveUserData,
    private readonly manager: InactivityManager
  ) {
    super();
    this.inactivityId = data.inactivityId ?? crypto.randomUUID();
    this.messageId = data.messageId;
    this.discordId = data.discordId;
    this.reason = data.reason;
    this.start = data.start ?? Math.floor(Date.now() / 1000);
    this.duration = data.duration;
  }

  async updateReason(reason: string): Promise<InactiveUser> {
    const user = new InactiveUser({ ...this.toJSON(), reason }, this.manager);
    return await user.save();
  }

  async save(): Promise<InactiveUser> {
    await this.handleSave();
    return await this.manager.addUser(this);
  }

  private async handleSave(): Promise<this> {
    if (!this.manager.data.application.discord.isClientOnline()) {
      throw new HypixelDiscordChatBridgeError("The discord bot doesn't seam to be online? Please restart the application");
    }
    const channel = await this.manager.data.application.discord.getChannel("Logger-Inactivity");
    if (!channel) throw new HypixelDiscordChatBridgeError('Channel "Logger-Inactivity" is disabled!');
    if (this.messageId) {
      await this.refreshMessage();
      return this;
    }
    const inactivityData = await this.manager.getInactivityDataResponse(this);
    const message = await channel.send(inactivityData);
    this.messageId = message.id;
    return this;
  }

  async refreshMessage(): Promise<void> {
    if (!this.messageId) return;
    const channel = await this.manager.data.application.discord.getChannel("Logger-Inactivity");
    if (!channel) throw new HypixelDiscordChatBridgeError('Channel "Logger-Inactivity" is disabled!');
    const message = await channel.messages.fetch(this.messageId).catch(() => null);
    if (!message) return;
    const inactivityData = await this.manager.getInactivityDataResponse(this);
    await message.edit(inactivityData);
  }

  async delete(): Promise<InactiveUser[]> {
    await this.handleDelete();
    return await this.manager.deleteUser(this);
  }

  private async handleDelete(): Promise<void> {
    if (!this.manager.data.application.discord.isClientOnline()) {
      throw new HypixelDiscordChatBridgeError("The discord bot doesn't seam to be online? Please restart the application");
    }
    const channel = await this.manager.data.application.discord.getChannel("Logger-Inactivity");
    if (!channel) throw new HypixelDiscordChatBridgeError('Channel "Logger-Inactivity" is disabled!');
    if (!this.messageId) return;
    const message = await channel.messages.fetch(this.messageId);
    const embeds = message.embeds.map((embed) => new EmbedHelper(embed.toJSON()).setColor("Red"));
    const component = message.components[0];
    if (!component || component.type !== ComponentType.ActionRow) return;
    const fixedButtons = component.components.flatMap((compontent) => {
      if (compontent.type !== ComponentType.Button) return [];
      return [
        new ButtonBuilder()
          .setCustomId(compontent.customId!)
          .setLabel(compontent.label!)
          .setStyle(compontent.style)
          .setDisabled(compontent.customId !== "getLinked")
      ];
    });
    await message.edit({ content: ":warning: This inactivity has expired", embeds, components: [new ActionRowBuilder<ButtonBuilder>().addComponents(fixedButtons)] });
  }

  async getDiscordUser(): Promise<GuildMember | null> {
    if (!this.discordId) return null;
    if (!this.manager.data.application.discord.isClientOnline()) {
      throw new HypixelDiscordChatBridgeError("The discord bot doesn't seam to be online? Please restart the application");
    }
    if (!this.manager.data.application.discord.isGuildReady()) {
      await this.manager.data.application.discord.loadGuild();
      throw new HypixelDiscordChatBridgeError("The discord server isn't ready. Please try again later");
    }

    return await this.manager.data.application.discord.guild.members.fetch(this.discordId).catch((error) => {
      this.manager.data.application.logError(toError(error));
      return null;
    });
  }

  get expires(): number {
    return this.start + this.duration;
  }

  get isExpired(): boolean {
    return this.expires <= Math.floor(Date.now() / 1000);
  }

  override toJSON(): InactiveUserData {
    return { inactivityId: this.inactivityId, messageId: this.messageId, discordId: this.discordId, reason: this.reason, start: this.start, duration: this.duration };
  }
}

export default InactiveUser;
