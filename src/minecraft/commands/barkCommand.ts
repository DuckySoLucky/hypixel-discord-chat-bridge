import MinecraftCommand from "../private/commands/MinecraftCommand.js";
import MinecraftCommandData from "../private/commands/MinecraftCommandData.js";

class BarkCommand extends MinecraftCommand {
  readonly variations: string[] = ["bark", "woof", "wruff", "grrr", "arf", "awoo", "awrf", "awruf"];
  override readonly data = new MinecraftCommandData().setName("bark").setDescription("bark").setAliases(this.variations.slice(1)).setAuthors(["it-pup"]);

  override async execute(username: string, message: string): Promise<void> {
    await this.send(this.variations[Math.floor(Math.random() * this.variations.length)] ?? "bark");
  }
}

export default BarkCommand;
