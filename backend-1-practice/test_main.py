import unittest

from main import Appoinment, appointments, create_appointment


class AppointmentTests(unittest.TestCase):
    def setUp(self):
        appointments.clear()

    def test_two_appointments_are_objects(self):
        first = create_appointment("Иванова А.А.", 1, 1, "10:00")
        second = create_appointment("Петрова А.А.", 1, 1, "11:00")
        self.assertIsInstance(first, Appoinment)
        self.assertEqual([(item.client_name, item.time) for item in appointments], [
            ("Иванова А.А.", "10:00"), ("Петрова А.А.", "11:00")
        ])
        self.assertEqual([first.id, second.id], [1, 2])

    def test_invalid_fields_do_not_create_appointment(self):
        cases = [
            ("", 1, 1, "12:00"), ("   ", 1, 1, "12:00"),
            (None, 1, 1, "12:00"), ("Клиент", 999, 1, "12:00"),
            ("Клиент", 1, 999, "12:00"), ("Клиент", None, 1, "12:00"),
            ("Клиент", 1, None, "12:00"), ("Клиент", True, 1, "12:00"),
            ("Клиент", 1, 1, ""), ("Клиент", 1, 1, None),
        ]
        for args in cases:
            with self.subTest(args=args):
                self.assertIsNone(create_appointment(*args))
                self.assertEqual(len(appointments), 0)

    def test_working_hours_and_time_format(self):
        for value in ["00:00", "07:59", "20:01", "24:00", "12:60", "8:00", "abc"]:
            with self.subTest(time=value):
                self.assertIsNone(create_appointment("Клиент", 1, 1, value))
        self.assertEqual(appointments, [])
        for value in ["08:00", "10:00", "19:59", "20:00"]:
            self.assertIsNotNone(create_appointment("Клиент", 1, 1, value))

    def test_booking_time_cannot_be_taken_twice(self):
        self.assertIsNotNone(create_appointment("Первый", 1, 1, "10:00"))
        self.assertIsNone(create_appointment("Второй", 1, 2, "10:00"))
        self.assertIsNone(create_appointment("Второй", 2, 2, "10:00"))
        self.assertEqual(len(appointments), 1)

    def test_invalid_attempt_keeps_existing_appointments(self):
        first = create_appointment("Клиент", 1, 1, "10:00")
        self.assertIsNone(create_appointment("", 1, 1, "11:00"))
        self.assertEqual(appointments, [first])


if __name__ == "__main__":
    unittest.main()
