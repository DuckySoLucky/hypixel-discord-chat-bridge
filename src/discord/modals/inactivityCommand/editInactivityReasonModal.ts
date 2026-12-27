import DiscordModal from "../../private/modals/DiscordModal.js";
import DiscordModalData from "../../private/modals/DiscordModalData.js";
import HypixelDiscordChatBridgeError from "../../../private/error.js";
import ManageInactivityCommand from "../../commands/verification/inactivity/manageInactivityCommand.js";
import { CommandFlags, CommandPermission, type ModalSubmitInteractionWithGuild } from "../../../types/discord.js";
import { SuccessEmbed } from "../../private/EmbedHelper.js";

class EditInactivityReasonModal extends DiscordModal {
  override readonly data = new DiscordModalData("editInactivityReason");
  override readonly flags = [CommandFlags.InactivityCommand, CommandFlags.VerificationCommand];
  override readonly permission = CommandPermission.Staff;

  override async execute(interaction: ModalSubmitInteractionWithGuild) {
    const manageInactivityCommand = new ManageInactivityCommand(this.discord);
    if (!interaction.isFromMessage()) throw new HypixelDiscordChatBridgeError("Unable to find the inactivity user");
    const inactiveUser = await manageInactivityCommand.getInactivityFromInactivityEmbed(interaction.message);
    if (!inactiveUser) throw new HypixelDiscordChatBridgeError("Unable to find the inactivity user");
    const reason = interaction.fields.getTextInputValue("editInactivityReasonReason").trim() || "No reason provided";
    const updatedUser = await inactiveUser.updateReason(reason);
    if (interaction.message.id !== updatedUser.messageId) {
      await interaction.message.edit(await this.discord.application.data.inactivity.getInactivityDataResponse(updatedUser));
    }
    await interaction.followUp({ embeds: [new SuccessEmbed().setDescription("Reason updated").setDevFooter("Amber")] });
  }
}

export default EditInactivityReasonModal;
