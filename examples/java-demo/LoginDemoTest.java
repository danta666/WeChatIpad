public final class LoginDemoTest {
    private static void check(LoginDemo.State actual, LoginDemo.State expected) {
        if (actual != expected) {
            throw new AssertionError("Expected " + expected + ", got " + actual);
        }
    }

    public static void main(String[] args) {
        LoginDemo demo = new LoginDemo();
        check(demo.status(0), LoginDemo.State.IDLE);
        int first = demo.start(1);
        check(demo.accept(first, LoginDemo.Action.CONFIRM, 2), LoginDemo.State.WAIT_SCAN);
        check(demo.accept(first, LoginDemo.Action.SCAN, 3), LoginDemo.State.WAIT_CONFIRM);
        check(demo.accept(first, LoginDemo.Action.SCAN, 4), LoginDemo.State.WAIT_CONFIRM);
        check(demo.accept(first, LoginDemo.Action.CONFIRM, 5), LoginDemo.State.READY);
        check(demo.status(70), LoginDemo.State.READY);

        int second = demo.start(71);
        check(demo.accept(second, LoginDemo.Action.SCAN, 130), LoginDemo.State.WAIT_CONFIRM);
        check(demo.accept(second, LoginDemo.Action.CONFIRM, 131), LoginDemo.State.EXPIRED);

        int third = demo.start(132);
        check(demo.accept(second, LoginDemo.Action.SCAN, 133), LoginDemo.State.WAIT_SCAN);
        check(demo.accept(third, LoginDemo.Action.CANCEL, 134), LoginDemo.State.CANCELLED);
        check(demo.accept(third, LoginDemo.Action.SCAN, 135), LoginDemo.State.CANCELLED);
        System.out.println("LoginDemo tests passed");
    }
}
