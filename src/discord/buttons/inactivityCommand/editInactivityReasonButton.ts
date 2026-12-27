import DiscordButton from "../../private/buttons/DiscordButton.js";
import DiscordButtonData from "../../private/buttons/DiscordButtonData.js";
import HypixelDiscordChatBridgeError from "../../../private/error.js";
import ManageInactivityCommand from "../../commands/verification/inactivity/manageInactivityCommand.js";
import { type ButtonInteractionWithGuild, ButtonResponse, CommandFlags, CommandPermission } from "../../../types/discord.js";
import { LabelBuilder, ModalBuilder, TextInputBuilder, TextInputStyle } from "discord.js";

class EditInactivityReasonButton extends DiscordButton {
  override readonly data = new DiscordButtonData("editInactivityReason");
  override readonly response = ButtonResponse.None;
  override readonly flags = [CommandFlags.InactivityCommand, CommandFlags.VerificationCommand];
  override readonly permission = CommandPermission.Staff;

  override async execute(interaction: ButtonInteractionWithGuild) {
    const manageInactivityCommand = new ManageInactivityCommand(this.discord);
    const inactiveUser = await manageInactivityCommand.getInactivityFromInactivityEmbed(interaction.message);
    if (!inactiveUser) throw new HypixelDiscordChatBridgeError("Unable to find the inactivity user");

    await interaction.showModal(
      new ModalBuilder()
        .setCustomId("editInactivityReason")
        .setTitle("Editing the Reason")
        .addLabelComponents(
          new LabelBuilder()
            .setLabel("Inactivity Reason")
            .setTextInputComponent(
              new TextInputBuilder()
                .setCustomId("editInactivityReasonReason")
                .setStyle(TextInputStyle.Paragraph)
                .setPlaceholder("No reason provided")
                .setRequired(false)
                .setValue(inactiveUser.reason)
            )
        )
    );
  }
}

export default EditInactivityReasonButton;
