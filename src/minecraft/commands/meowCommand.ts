import MinecraftCommand from "../private/commands/MinecraftCommand.js";
import MinecraftCommandData from "../private/commands/MinecraftCommandData.js";

class MeowCommand extends MinecraftCommand {
  readonly variations: string[] = ["meow", "mrrp", "mrrrp", "mrow", "mrraow", "mew", "nya", "purr"];
  override readonly data = new MinecraftCommandData().setName("meow").setDescription("meow").setAliases(this.variations.slice(1)).setAuthors(["Amber"]);

  override async execute(username: string, message: string): Promise<void> {
    await this.send(this.variations[Math.floor(Math.random() * this.variations.length)] ?? "meow");
  }
}

export default MeowCommand;
