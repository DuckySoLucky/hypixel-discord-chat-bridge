import EditInactivityReasonButton from "../src/discord/buttons/inactivityCommand/editInactivityReasonButton.js";
import EditInactivityReasonModal from "../src/discord/modals/inactivityCommand/editInactivityReasonModal.js";
import InactivityManager from "../src/data/inactivity/InactivityManager.js";
import assert from "node:assert/strict";
import test from "node:test";
import type DataManager from "../src/data/DataManager.js";
import type InactiveUser from "../src/data/inactivity/InactiveUser.js";
import type { ButtonInteractionWithGuild, DiscordManagerWithClient, ModalSubmitInteractionWithGuild } from "../src/types/discord.js";
import type { InactiveUserData } from "../src/types/inactivity.js";

class TestInactivityManager extends InactivityManager {
  constructor(
    data: DataManager,
    readonly stored: InactiveUserData[]
  ) {
    super(data);
  }

  override getFullData(): Promise<InactiveUser[]> {
    return Promise.resolve(this.parseData(this.stored));
  }

  protected override mutateData(mutator: (data: InactiveUserData[]) => InactiveUserData[]): Promise<InactiveUser[]> {
    const next = mutator(this.stored);
    this.stored.splice(0, this.stored.length, ...next);
    return Promise.resolve(this.parseData(this.stored));
  }

  override getInactivityDataResponse(user: InactiveUser) {
    return Promise.resolve({ content: `reason:${user.reason}` });
  }
}

function createTestHarness() {
  const stored: InactiveUserData[] = [
    { inactivityId: "inact-1", messageId: "log-msg-1", discordId: "user-1", reason: "Old reason", start: Math.floor(Date.now() / 1000), duration: 86_400 }
  ];

  const editedLogMessages: unknown[] = [];
  const logMessage = {
    id: "log-msg-1",
    edit: (payload: unknown) => {
      editedLogMessages.push(payload);
      return Promise.resolve();
    }
  };

  const fakeDiscord = {
    isClientOnline: () => true,
    getChannel: (name: string) =>
      Promise.resolve(name === "Logger-Inactivity" ? { messages: { fetch: (id: string) => Promise.resolve(id === "log-msg-1" ? logMessage : null) } } : null)
  } as unknown as DiscordManagerWithClient;

  const fakeData = {
    application: { discord: fakeDiscord },
    linked: { getUserByDiscordId: () => Promise.resolve({ getHypixelPlayer: () => Promise.resolve(null) }) }
  } as unknown as DataManager;

  const manager = new TestInactivityManager(fakeData, stored);
  (fakeData as unknown as { inactivity: InactivityManager }).inactivity = manager;
  (fakeDiscord as unknown as { application: { data: DataManager } }).application = { data: fakeData };

  return { stored, editedLogMessages, fakeDiscord, manager };
}

test("EditInactivityReasonButton opens modal prefilled with current inactivity reason", async () => {
  const { fakeDiscord } = createTestHarness();
  const button = new EditInactivityReasonButton(fakeDiscord);

  let shownModal: { custom_id?: string; title?: string } | undefined;
  const interaction = {
    message: { id: "log-msg-1", author: { id: "bot-1" }, client: { user: { id: "bot-1" } }, embeds: [{ fields: [{ name: "Inactivity ID", value: "`inact-1`" }] }] },
    showModal: (modal: { toJSON: () => { custom_id?: string; title?: string } }) => {
      shownModal = modal.toJSON();
      return Promise.resolve();
    }
  } as unknown as ButtonInteractionWithGuild;

  await button.execute(interaction);

  assert.ok(shownModal);
  assert.equal(shownModal.custom_id, "editInactivityReason");
  assert.equal(shownModal.title, "Editing the Reason");
});

test("EditInactivityReasonModal updates stored reason and refreshes logger message", async () => {
  const { stored, editedLogMessages, fakeDiscord } = createTestHarness();
  const modal = new EditInactivityReasonModal(fakeDiscord);

  const followUps: unknown[] = [];
  const interaction = {
    isFromMessage: () => true,
    message: { id: "log-msg-1", author: { id: "bot-1" }, client: { user: { id: "bot-1" } }, embeds: [{ fields: [{ name: "Inactivity ID", value: "`inact-1`" }] }] },
    fields: { getTextInputValue: (id: string) => (id === "editInactivityReasonReason" ? "Updated vacation reason" : "") },
    followUp: (payload: unknown) => {
      followUps.push(payload);
      return Promise.resolve();
    }
  } as unknown as ModalSubmitInteractionWithGuild;

  await modal.execute(interaction);

  assert.equal(stored.length, 1);
  assert.equal(stored[0]?.reason, "Updated vacation reason");
  assert.equal(editedLogMessages.length, 1);
  assert.deepEqual(editedLogMessages[0], { content: "reason:Updated vacation reason" });
  assert.equal(followUps.length, 1);
});

test("EditInactivityReasonModal falls back to default reason when submitted blank", async () => {
  const { stored, fakeDiscord } = createTestHarness();
  const modal = new EditInactivityReasonModal(fakeDiscord);

  const editedSourceMessages: unknown[] = [];
  const followUps: unknown[] = [];
  const interaction = {
    isFromMessage: () => true,
    message: {
      id: "other-msg-2",
      author: { id: "bot-1" },
      client: { user: { id: "bot-1" } },
      embeds: [{ fields: [{ name: "Inactivity ID", value: "`inact-1`" }] }],
      edit: (payload: unknown) => {
        editedSourceMessages.push(payload);
        return Promise.resolve();
      }
    },
    fields: { getTextInputValue: () => "   " },
    followUp: (payload: unknown) => {
      followUps.push(payload);
      return Promise.resolve();
    }
  } as unknown as ModalSubmitInteractionWithGuild;

  await modal.execute(interaction);

  assert.equal(stored[0]?.reason, "No reason provided");
  assert.equal(editedSourceMessages.length, 1);
  assert.deepEqual(editedSourceMessages[0], { content: "reason:No reason provided" });
  assert.equal(followUps.length, 1);
});
