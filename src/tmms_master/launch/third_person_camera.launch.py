import os

from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch_ros.actions import Node


def generate_launch_description():
    z2_share = get_package_share_directory('z2mini_gimbal')
    tmms_share = get_package_share_directory('tmms_master')

    z2_defaults = os.path.join(z2_share, 'config', 'params.yaml')
    tmms_overrides = os.path.join(
        tmms_share, 'config', 'third_person_camera.yaml'
    )

    return LaunchDescription([
        Node(
            package='z2mini_gimbal',
            executable='gimbal_node',
            name='gimbal_node',
            parameters=[z2_defaults, tmms_overrides],
            output='screen',
        ),
        Node(
            package='z2mini_gimbal',
            executable='video_node',
            name='video_node',
            parameters=[z2_defaults, tmms_overrides],
            output='screen',
        ),
    ])