/**
 * A local UI model. Each attempt owns its deadline and accepts only its own events.
 * No account data or network access is needed.
 */
public final class LoginDemo {
    enum State {
        IDLE, WAIT_SCAN, WAIT_CONFIRM, READY, CANCELLED, EXPIRED
    }

    enum Action {
        SCAN, CONFIRM, CANCEL
    }

    private State state = State.IDLE;
    private int attempt;
    private long deadline;

    int start(long now) {
        attempt++;
        deadline = now + 60;
        state = State.WAIT_SCAN;
        return attempt;
    }

    State status(long now) {
        if (pending() && now >= deadline) {
            state = State.EXPIRED;
        }
        return state;
    }

    private boolean pending() {
        return state == State.WAIT_SCAN || state == State.WAIT_CONFIRM;
    }

    State accept(int source, Action action, long now) {
        status(now);
        if (source != attempt || !pending()) {
            return state;
        }

        if (action == Action.CANCEL) {
            state = State.CANCELLED;
        } else if (state == State.WAIT_SCAN && action == Action.SCAN) {
            state = State.WAIT_CONFIRM;
        } else if (state == State.WAIT_CONFIRM && action == Action.CONFIRM) {
            state = State.READY;
        }
        return state;
    }

    public static void main(String[] args) {
        LoginDemo demo = new LoginDemo();
        int first = demo.start(0);
        System.out.println(demo.status(0));
        System.out.println(demo.accept(first, Action.SCAN, 3));
        System.out.println(demo.accept(first, Action.CONFIRM, 6));

        int second = demo.start(10);
        System.out.println("Timeout: " + demo.status(70));
        demo.start(71);
        System.out.println("Late scan: " + demo.accept(second, Action.SCAN, 72));
    }
}
